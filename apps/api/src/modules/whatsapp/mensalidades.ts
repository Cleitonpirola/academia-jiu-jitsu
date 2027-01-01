import {dadosCobranca,preencherCobranca,marcadoresCobranca,type DadosCobranca} from './personalizacao-cobranca.js';
import { consultarModeloCobranca } from './modelos.js';
import { janelasLembrete, lerCobranca } from './cobranca.js';
import { z } from 'zod';
import { today } from '../../domain.js';
import type { LembreteMensalidade, Repository } from '../../repository.js';
import { menorDeIdade } from '../auth/familia.js';
import { referenciaMensagemMeta } from './webhook.js';

type Resultado = Pick<LembreteMensalidade, 'situacao' | 'motivo'> & { situacao: 'aceito' | 'falhou' | 'indeterminado'; referenciaMeta?: string };
type NumeroResolvido = { destino: string } | { motivo: string };
export type TransporteLembrete = {
  nome: string;
  resolver(telefone: string): Promise<NumeroResolvido>;
  enviar(destino: string, texto: string, pendencia?: boolean, textoModelo?: string, confirmarPendencia?: () => Promise<boolean>, dados?:DadosCobranca): Promise<Resultado>;
};

const numeroBrasileiro = /^55[1-9]\d(?:9\d{8}|[2-5]\d{7})$/;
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
    async enviar(chatId, text, _pendencia, _modelo, confirmarPendencia) {
      try {
        if(confirmarPendencia && !await confirmarPendencia())return {situacao:'falhou',motivo:'pendencia_regularizada'};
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

export function transporteMeta(config: { versao: string; telefoneId: string; token: string; modelo: string; origemApp: string; modeloPendencia?: string; contaId?:string }, request = fetch): TransporteLembrete {
  const url = `https://graph.facebook.com/${config.versao}/${config.telefoneId}/messages`;
  return {
    nome: 'meta',
    async resolver(telefone) {
      return numeroBrasileiro.test(telefone) ? { destino: telefone } : { motivo: 'numero_invalido' };
    },
    async enviar(destino, _texto, pendencia = false, textoModelo, confirmarPendencia, personalizacao) {
      if (!textoModelo && pendencia && !config.modeloPendencia) return { situacao: 'falhou', motivo: 'modelo_pendencia_ausente' };
      try {
        const modelo = textoModelo ? await consultarModeloCobranca(config,textoModelo,request) : null;
        if(modelo && !modelo.aprovado)return {situacao:'falhou',motivo:'modelo_nao_aprovado_como_utilidade'};
        const campos=textoModelo?marcadoresCobranca(textoModelo):['link' as const];
        if(campos.some(c=>c!=='link'&&!personalizacao?.[c]))return {situacao:'falhou',motivo:'personalizacao_ausente'};
        if(confirmarPendencia && !await confirmarPendencia())return {situacao:'falhou',motivo:'pendencia_regularizada'};
        const response = await request(url, {
          method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
          headers: { Authorization: `Bearer ${config.token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messaging_product: 'whatsapp', recipient_type: 'individual', to: destino, type: 'template',
            template: {
              name: modelo?.nome ?? (pendencia ? config.modeloPendencia : config.modelo), language: { code: 'pt_BR' },
              components: [{ type: 'body', parameters: campos.map(c=>({type:'text',text:c==='link'?config.origemApp:personalizacao![c]})) }],
            },
          }),
        });
        if (!response.ok) {
          const rejeitado = [400, 401, 403, 404, 422, 429].includes(response.status);
          return { situacao: rejeitado ? 'falhou' : 'indeterminado', motivo: 'envio_http_' + response.status };
        }
        const dados = await response.json() as { messages?: { id?: unknown }[] };
        const id = dados.messages?.[0]?.id;
        return typeof id === 'string' && id.startsWith('wamid.') && id.length > 6
          ? { situacao: 'aceito', motivo: null, referenciaMeta: referenciaMensagemMeta(id) }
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
  const autorizacoes = autorizacoesSchema.parse(JSON.parse(env.WHATSAPP_DESTINATARIOS || '{}'));
  const provedor = z.enum(['meta', 'waha']).parse(env.WHATSAPP_PROVEDOR || 'waha');
  if (provedor === 'meta') {
    const config = {
      versao: z.string().regex(/^v\d+\.0$/).parse(env.META_WHATSAPP_VERSAO),
      telefoneId: z.string().regex(/^\d{5,25}$/).parse(env.META_WHATSAPP_TELEFONE_ID),
      token: z.string().regex(/^[A-Za-z0-9_-]{20,}$/).parse(env.META_WHATSAPP_TOKEN),
      modelo: z.string().regex(/^[a-z0-9_]{1,512}$/).parse(env.META_WHATSAPP_MODELO),
      origemApp,
      contaId: env.META_WHATSAPP_CONTA_ID,
      modeloPendencia: env.META_WHATSAPP_MODELO_PENDENCIA ? z.string().regex(/^[a-z0-9_]{1,512}$/).parse(env.META_WHATSAPP_MODELO_PENDENCIA) : undefined,
    };
    return { origemApp, autorizacoes, transporte: transporteMeta(config), modeloPendencia: config.modeloPendencia };
  }
  const url = new URL(z.url({ protocol: /^https?$/ }).parse(env.WAHA_URL));
  if (url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('Origem WAHA inválida.');
  const chave = z.string().trim().min(24).parse(env.WAHA_API_KEY);
  const sessao = z.string().regex(/^[\w-]+$/).parse(env.WAHA_SESSAO || 'default');
  return { origemApp, autorizacoes, transporte: transporteWaha(url.origin, chave, sessao) };
}

export async function processarLembretes(
  repo: Repository,
  config: NonNullable<ReturnType<typeof configurarLembretes>>,
  data = today(),
  horario?: string,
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

  const regras = horario ? await lerCobranca(repo) : null;
  const preVencimento = regras?.diasPreVencimento ? new Date(Date.parse(data+'T00:00:00Z')+regras.diasPreVencimento*86400000).toISOString().slice(0,10) : undefined;
  const elegivel = (vencimento:string) => horario ? vencimento<=data || vencimento===preVencimento : vencimento===data;
  const alunosProcessados = new Set<string>();
  for (const mensalidade of await repo.mensalidadesParaLembrete(data, alunoIds, Boolean(horario),preVencimento)) {
    const { id, alunoId } = mensalidade;
    const pendencia = mensalidade.dataVencimento < data;
    // O modelo "vence hoje" nunca é usado para uma mensalidade atrasada.
    if (!horario && pendencia && transporte.nome === 'meta' && !config.modeloPendencia) continue;
    if (horario && alunosProcessados.has(alunoId)) continue;
    const numero = await destinatario(alunoId);
    if (!numero) continue;
    if (horario) alunosProcessados.add(alunoId);
    const registroId = horario ? `${alunoId}:${data}:${horario}` : id;
    // Evita repetir no dia de transição um envio realizado pelo agendador antigo.
    const legado = horario ? await repo.get('LembreteMensalidade', id) : null;
    if (legado && legado.atualizadoEm.slice(0,10) === data) continue;
    const registro = { id: registroId, provedor: transporte.nome, situacao: 'reservado' as const, motivo: null, atualizadoEm: new Date().toISOString() };
    const reservado = horario ? await repo.reservarDisparo({...registro, mensalidadeId:id}) : await repo.reservarLembrete(registro);
    if (!reservado) continue;
    const tabela = horario ? 'DisparoMensalidade' as const : 'LembreteMensalidade' as const;

    const destino = await transporte.resolver(numero);
    const contato = await destinatario(alunoId);
    const atual = await repo.get('Mensalidade', id);
    if (contato !== numero || !atual || atual.alunoId !== alunoId || (!elegivel(atual.dataVencimento) || atual.dataVencimento!==mensalidade.dataVencimento) || atual.dataPagamento) {
      if (atual) await repo.remove(tabela, registroId);
      continue;
    }

    // Após chamar o provedor, uma recusa ambígua ou queda do processo exige conferência antes de reenviar.
    const confirmarPendencia = async () => {
      const m = await repo.get('Mensalidade',id);
      return Boolean(m && !m.dataPagamento && m.alunoId===alunoId && elegivel(m.dataVencimento) && m.dataVencimento===mensalidade.dataVencimento && await destinatario(alunoId)===numero);
    };
    const textoModelo = regras ? (mensalidade.dataVencimento>data ? regras.mensagemPreVencimento : pendencia ? regras.mensagemPendencia : regras.mensagemVencimento) : undefined;
    const alunoAtual=await repo.get('Aluno',alunoId);
    const personalizacao=dadosCobranca(alunoAtual?.nome??'',mensalidade.dataVencimento,origemApp);
    const resultado: Resultado = 'destino' in destino
      ? await transporte.enviar(destino.destino, textoModelo ? preencherCobranca(textoModelo,personalizacao) : `Olá! ${pendencia ? 'Há mensalidade pendente na academia' : 'Uma mensalidade da academia vence hoje'}. Consulte o Financeiro no Tatame: ${origemApp}`, pendencia, textoModelo, confirmarPendencia, personalizacao)
      : { situacao: 'falhou', motivo: destino.motivo };
    const { referenciaMeta, ...dados } = resultado;
    await repo.update(tabela, registroId, { ...dados, atualizadoEm: new Date().toISOString() });
    if (referenciaMeta) console.info('WhatsApp aceite Meta', JSON.stringify({ mensalidade: id, mensagem: referenciaMeta }));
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
    if (execucao) return;
    execucao = (async () => {
      const {horarios} = await lerCobranca(repo);
      for (const janela of janelasLembrete(horarios)) await processarLembretes(repo, configuracao, janela.data, janela.horario);
    })()
      .catch(() => console.error('WhatsApp mensalidades: falha ao processar ou gravar o resultado.'))
      .finally(() => { execucao = undefined; });
  };
  verificar();
  const timer = setInterval(verificar, 60 * 1000).unref();
  return async () => {
    clearInterval(timer);
    await execucao;
  };
}
