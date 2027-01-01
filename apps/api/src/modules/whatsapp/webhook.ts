import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import express, { type ErrorRequestHandler } from 'express';
import { z } from 'zod';

export type ConfiguracaoWebhook = { verificacao: string; segredoApp: string; telefoneId: string };
export type RetornoMeta = { mensagem: string; situacao: 'sent' | 'delivered' | 'read' | 'failed'; ocorridoEm: string; erros: number[] };
export const referenciaMensagemMeta = (id: string) => createHash('sha256').update(id).digest('hex');

export function configurarWebhook(env: NodeJS.ProcessEnv): ConfiguracaoWebhook | null {
  if (!env.META_WHATSAPP_WEBHOOK_TOKEN && !env.META_APP_SECRET) return null;
  const parsed = z.object({
    verificacao: z.string().regex(/^[A-Za-z0-9_-]{32,128}$/),
    segredoApp: z.string().regex(/^[a-fA-F0-9]{32}$/),
    telefoneId: z.string().regex(/^\d{5,25}$/),
  }).safeParse({ verificacao: env.META_WHATSAPP_WEBHOOK_TOKEN, segredoApp: env.META_APP_SECRET, telefoneId: env.META_WHATSAPP_TELEFONE_ID });
  if (!parsed.success) {
    console.error('WhatsApp webhook: configuração incompleta ou inválida. Endpoint desativado.');
    return null;
  }
  return parsed.data;
}

const envelope = z.object({
  object: z.literal('whatsapp_business_account'),
  entry: z.array(z.object({
    changes: z.array(z.object({ field: z.string(), value: z.object({
      metadata: z.object({ phone_number_id: z.string() }).optional(),
      statuses: z.array(z.unknown()).max(1000).optional(),
    }) })).max(1000),
  })).max(1000),
});
const estado = z.object({
  id: z.string().startsWith('wamid.').min(7).max(512),
  status: z.enum(['sent', 'delivered', 'read', 'failed']),
  timestamp: z.string().regex(/^\d{1,12}$/).refine(v => Number(v) <= 253402300799),
  errors: z.array(z.object({ code: z.number().int().nonnegative().max(2147483647) })).max(32).optional(),
});

/** Montado antes dos parsers JSON e do login: Meta assina os bytes originais. */
export function webhookRouter(config: ConfiguracaoWebhook | null, registrar: (retorno: RetornoMeta) => void = retorno => {
  console.info('WhatsApp retorno Meta', JSON.stringify(retorno));
}) {
  const router = express.Router();
  // Apenas evita repetição nos logs deste processo. Reenvios após reinício são seguros:
  // o webhook não altera banco, mensalidade, pagamento ou agenda de disparos.
  const recentes = new Map<string, number>();
  router.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (!config) { res.status(503).json({ message: 'Webhook não configurado.' }); return; }
    next();
  });
  router.get('/', (req, res) => {
    const token = req.query['hub.verify_token'], desafio = req.query['hub.challenge'];
    const esperado = Buffer.from(config!.verificacao);
    if (req.query['hub.mode'] !== 'subscribe' || typeof token !== 'string' || Buffer.byteLength(token) !== esperado.length
      || !timingSafeEqual(Buffer.from(token), esperado) || typeof desafio !== 'string' || !/^[A-Za-z0-9_-]{1,256}$/.test(desafio)) {
      res.sendStatus(403); return;
    }
    res.type('text/plain').send(desafio);
  });
  router.post('/', (req, res, next) => {
    if (!req.is('application/json') || (req.headers['content-encoding'] && req.headers['content-encoding'] !== 'identity')) {
      res.sendStatus(415); return;
    }
    next();
  }, express.raw({ type: 'application/json', limit: '1mb', inflate: false }), (req, res) => {
    const assinatura = req.get('X-Hub-Signature-256');
    if (!Buffer.isBuffer(req.body) || !assinatura || !/^sha256=[a-fA-F0-9]{64}$/.test(assinatura)
      || !timingSafeEqual(createHmac('sha256', config!.segredoApp).update(req.body).digest(), Buffer.from(assinatura.slice(7), 'hex'))) {
      res.sendStatus(403); return;
    }
    let body: unknown;
    try { body = JSON.parse(req.body.toString('utf8')); } catch { res.sendStatus(400); return; }
    const parsed = envelope.safeParse(body);
    if (!parsed.success) { res.sendStatus(400); return; }
    const retornos: RetornoMeta[] = [];
    for (const entry of parsed.data.entry) for (const change of entry.changes) {
      if (change.field !== 'messages' || change.value.metadata?.phone_number_id !== config!.telefoneId) continue;
      for (const item of change.value.statuses ?? []) {
        const parsedEstado = estado.safeParse(item);
        if (!parsedEstado.success) { res.sendStatus(400); return; }
        const { id, status, timestamp, errors } = parsedEstado.data;
        retornos.push({ mensagem: referenciaMensagemMeta(id), situacao: status,
          ocorridoEm: new Date(Number(timestamp) * 1000).toISOString(), erros: [...new Set(errors?.map(e => e.code) ?? [])].sort((a,b) => a-b) });
      }
    }
    const agora = Date.now();
    for (const retorno of retornos) {
      const chave = JSON.stringify(retorno);
      if ((recentes.get(chave) ?? 0) > agora) continue;
      registrar(retorno);
      recentes.delete(chave);
      recentes.set(chave, agora + 7 * 86400000);
      while (recentes.size > 10000) recentes.delete(recentes.keys().next().value!);
    }
    res.sendStatus(200);
  });
  router.use((_req, res) => res.sendStatus(405));
  const errors: ErrorRequestHandler = (error, _req, res, _next) => {
    if (error.type === 'entity.too.large') { res.sendStatus(413); return; }
    console.error('WhatsApp webhook: falha ao receber ou registrar retorno.');
    res.sendStatus(500);
  };
  router.use(errors);
  return router;
}
