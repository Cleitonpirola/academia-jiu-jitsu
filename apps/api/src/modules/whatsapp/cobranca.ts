import { z } from 'zod';
import type { Repository } from '../../repository.js';

export const textosCobranca = {
  mensagemBloqueio: 'Seu check-in está bloqueado por mensalidade pendente. Regularize com a academia para liberar seu acesso.',
  mensagemVencimento: 'Olá! Uma mensalidade da academia vence hoje. Consulte o Financeiro no Tatame: {link}. Se já realizou o pagamento, desconsidere este lembrete.',
  mensagemPendencia: 'Olá! Há mensalidade pendente na academia. Consulte o Financeiro no Tatame: {link}. Se já realizou o pagamento, avise a academia para confirmar a baixa.',
};
const textoWhatsApp = z.string().trim().min(10).max(1024)
  .refine(texto => texto.split('{link}').length === 2 && !/[{}]/.test(texto.replace('{link}', '')), 'Inclua {link} uma única vez, sem outros marcadores.');
export const cobrancaSchema = z.object({
  mensagemBloqueio: z.string().trim().min(5).max(500).default(textosCobranca.mensagemBloqueio),
  mensagemVencimento: textoWhatsApp.default(textosCobranca.mensagemVencimento),
  mensagemPendencia: textoWhatsApp.default(textosCobranca.mensagemPendencia),
  diasBloqueio: z.number().int().min(1).max(365),
  horarios: z.array(z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/)).max(24)
    .refine(horas => new Set(horas).size === horas.length, 'Não repita horários.'),
}).strict();
export const cobrancaPadrao = { diasBloqueio: 1, horarios: ['09:00'], ...textosCobranca };
export async function lerCobranca(repo: Pick<Repository, 'get'>) {
  const row = await repo.get('ConfiguracaoCobranca', 'principal');
  return row ? { diasBloqueio: row.diasBloqueio, horarios: JSON.parse(row.horarios) as string[], mensagemBloqueio:row.mensagemBloqueio, mensagemVencimento:row.mensagemVencimento, mensagemPendencia:row.mensagemPendencia } : cobrancaPadrao;
}

const relogio = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
/** Só executa o horário atual ou até cinco minutos depois; não acumula cobranças após indisponibilidade. */
export function janelasLembrete(horarios: string[], agora = new Date()) {
  const partes = Object.fromEntries(relogio.formatToParts(agora).map(p => [p.type, p.value]));
  const minutos = Number(partes.hour) * 60 + Number(partes.minute);
  const elegiveis = [...horarios].sort().filter(hora => {
    const [h, m] = hora.split(':').map(Number);
    const atraso = minutos - h * 60 - m;
    return atraso >= 0 && atraso < 5;
  });
  return elegiveis.map(horario => ({data: `${partes.year}-${partes.month}-${partes.day}`, horario}));
}
