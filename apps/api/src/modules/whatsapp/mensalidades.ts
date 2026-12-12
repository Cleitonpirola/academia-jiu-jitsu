import { z } from 'zod';
import { today } from '../../domain.js';
import type { LembreteMensalidade, Repository } from '../../repository.js';
import { menorDeIdade } from '../auth/familia.js';

type Resultado = Pick<LembreteMensalidade, 'situacao' | 'motivo'> & { situacao: 'aceito' | 'falhou' | 'indeterminado' };
type NumeroResolvido = { destino: string } | { motivo: string };
export type TransporteLembrete = {
  nome: string;
  resolver(telefone: string): Promise<NumeroResolvido>;
  enviar(destino: string, texto: string): Promise<Resultado>;
};

const numeroBrasileiro = /^55[1-9]\d(?:9\d{8}|[2-5]\d{7})$/;
const horaBrasil = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', hourCycle: 'h23' });
const autorizacoesSchema = z.record(z.string().uuid(), z.string().regex(numeroBrasileiro));

function telefoneBrasil(valor: string) {
  const digitos = valor.replace(/\D/g, '');
  return digitos.length === 10 || digitos.length === 11 ? '55' + digitos : digitos;
}

export function transporteWaha(origem: string, chave: string, sessao: string, request = fetch): TransporteLembrete {
  const headers = { 'X-Api-Key': chave, 'Content-Type': 'application/json' };
  const chamar = (rota: string, init: RequestInit = {}) =>
    request(origem + rota, { ...init, headers, redirect: 'error', signal: AbortSignal.timeout(8000) });

  return {
    nome: 'waha',
    async resolver(telefone) {
      try {
        const query = new URLSearchParams({ phone: telefone, session: sessao });
        const response = await chamar('/api/contacts/check-exists?' + query);
        if (!response.ok) return { motivo: 'consulta_http_' + response.status };
        const dados = await response.json() as { numberExists?: boolean; chatId?: string };
        if (dados.numberExists === false) return { motivo: 'numero_sem_whatsapp' };
        if (dados.numberExists !== true || typeof dados.chatId !== 'string' || !/^\d+@(c\.us|lid|s\.whatsapp\.net)$/.test(dados.chatId)) {
          return { motivo: 'destino_nao_confirmado' };
        }
        return { destino: dados.chatId };
      } catch {
        return { motivo: 'consulta_indisponivel' };
      }
    },
    async enviar(chatId, text) {
      try {
        const response = await chamar('/api/sendText', {
          method: 'POST', body: JSON.stringify({ session: sessao, chatId, text, linkPreview: false }),
        });
        if (!response.ok) {
          const rejeitado = [400, 401, 403, 404, 422, 429].includes(response.status);
          return { situacao: rejeitado ? 'falhou' : 'indeterminado', motivo: 'envio_http_' + response.status };
        }
        const dados = await response.json() as { id?: unknown };
        return typeof dados.id === 'string' && dados.id.trim()
          ? { situacao: 'aceito', motivo: null }
          : { situacao: 'indeterminado', motivo: 'envio_sem_identificador' };
      } catch {
        return { situacao: 'indeterminado', motivo: 'envio_sem_resposta' };
      }
    },
  };
}

export function configurarLembretes(env: NodeJS.ProcessEnv) {
  if (env.WHATSAPP_LEMBRETES !== 'true') return null;
  const origemApp = z.url({ protocol: /^https$/ }).parse(env.APP_ORIGIN);
  const url = new URL(z.url({ protocol: /^https?$/ }).parse(env.WAHA_URL));
  if (url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('Origem WAHA inválida.');
  const chave = z.string().trim().min(24).parse(env.WAHA_API_KEY);
  const sessao = z.string().regex(/^[\w-]+$/).parse(env.WAHA_SESSAO || 'default');
  const autorizacoes = autorizacoesSchema.parse(JSON.parse(env.WHATSAPP_DESTINATARIOS || '{}'));
  return { origemApp, autorizacoes, transporte: transporteWaha(url.origin, chave, sessao) };
}

export async function processarLembretes(
  repo: Repository,
  config: NonNullable<ReturnType<typeof configurarLembretes>>,
  data = today(),
) {
  const { autorizacoes, transporte, origemApp } = config;
  const alunoIds = Object.keys(autorizacoes);
  if (!alunoIds.length) return;

  async function destinatario(alunoId: string) {
    const aluno = await repo.get('Aluno', alunoId);
    if (!aluno || aluno.situacao !== 'ativo' || aluno.bolsista) return null;
    const numero = autorizacoes[alunoId];
    if (menorDeIdade(aluno, data) || aluno.acessoPrincipal === 'responsavel' || aluno.possuiCelular === false) {
      const vinculos = await repo.list('ResponsavelAluno');
      return vinculos.some(v => v.alunoId === alunoId && v.tipoVinculo === 'responsavel' && telefoneBrasil(v.telefone) === numero)
        ? numero : null;
    }
    return telefoneBrasil(aluno.telefone) === numero ? numero : null;
  }

  for (const mensalidade of await repo.mensalidadesParaLembrete(data, alunoIds)) {
    const { id, alunoId } = mensalidade;
    const numero = await destinatario(alunoId);
    if (!numero || !(await repo.reservarLembrete({
      id, provedor: transporte.nome, situacao: 'reservado', motivo: null, atualizadoEm: new Date().toISOString(),
    }))) continue;

    const destino = await transporte.resolver(numero);
    const contato = await destinatario(alunoId);
    const atual = await repo.get('Mensalidade', id);
    if (contato !== numero || !atual || atual.alunoId !== alunoId || atual.dataVencimento !== data || atual.dataPagamento) {
      if (atual) await repo.remove('LembreteMensalidade', id);
      continue;
    }

    // Após chamar o provedor, uma recusa ambígua ou queda do processo exige conferência antes de reenviar.
    const resultado: Resultado = 'destino' in destino
      ? await transporte.enviar(destino.destino, `Olá! Uma mensalidade da academia vence hoje. Consulte o Financeiro no Tatame: ${origemApp}`)
      : { situacao: 'falhou', motivo: destino.motivo };
    await repo.update('LembreteMensalidade', id, { ...resultado, atualizadoEm: new Date().toISOString() });
    if (resultado.motivo) console.warn('WhatsApp mensalidades', id, resultado.situacao, resultado.motivo);
  }
}

export function iniciarLembretes(repo: Repository, env: NodeJS.ProcessEnv) {
  let config: ReturnType<typeof configurarLembretes>;
  try {
    config = configurarLembretes(env);
  } catch {
    console.error('WhatsApp mensalidades: revise as variáveis de configuração.');
    return async () => {};
  }
  if (!config) return async () => {};

  const configuracao = config;
  let execucao: Promise<void> | undefined;
  const verificar = () => {
    const hora = Number(horaBrasil.format(new Date()));
    if (hora < 9 || hora >= 12 || execucao) return;
    execucao = processarLembretes(repo, configuracao)
      .catch(() => console.error('WhatsApp mensalidades: falha ao processar ou gravar o resultado.'))
      .finally(() => { execucao = undefined; });
  };
  verificar();
  const timer = setInterval(verificar, 5 * 60 * 1000).unref();
  return async () => {
    clearInterval(timer);
    await execucao;
  };
}
