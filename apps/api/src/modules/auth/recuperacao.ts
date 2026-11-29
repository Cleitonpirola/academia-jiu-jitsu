export const VALIDADE_RECUPERACAO_MS = 15 * 60_000;
export const INTERVALO_RECUPERACAO_MS = 60_000;

export interface RecuperacaoSenha {
  id: string;
  tokenHash: string;
  email: string;
  credencialHash: string;
  solicitadoEm: string;
  expiraEm: string;
}

export interface EmailRecuperacao {
  origem: string;
  enviar(email: string, link: string): Promise<void>;
}

type FalhaEnvio = 'configuracao' | 'resposta_provedor' | 'tempo_esgotado' | 'conexao';

export class ErroEnvioRecuperacao extends Error {
  constructor(readonly codigo: FalhaEnvio, readonly status?: number) {
    super('Serviço de e-mail indisponível.');
    this.name = 'ErroEnvioRecuperacao';
  }
}

export function diagnosticoRecuperacao(erro: unknown) {
  if (erro instanceof ErroEnvioRecuperacao) {
    return { etapa: 'envio', codigo: erro.codigo, ...(erro.status === undefined ? {} : { status: erro.status }) };
  }
  return { etapa: 'processamento' };
}

export function configurarEmailRecuperacao(env: NodeJS.ProcessEnv): EmailRecuperacao | null {
  const { RESEND_API_KEY: chave, RESEND_FROM: remetente, PASSWORD_RESET_ORIGIN: origem } = env;
  if (!chave || !remetente || !origem) return null;
  const url = new URL(origem);
  if (url.protocol !== 'https:' || url.origin !== origem || (env.APP_ORIGIN && env.APP_ORIGIN !== origem)) {
    throw new Error('PASSWORD_RESET_ORIGIN deve ser a mesma origem HTTPS do Tatame em APP_ORIGIN, sem caminho.');
  }
  return {
    origem,
    async enviar(email, link) {
      if (chave !== chave.trim() || /[\r\n]/.test(chave) || /[\r\n]/.test(remetente)) {
        throw new ErroEnvioRecuperacao('configuracao');
      }
      let response: Response;
      try {
        response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            from: remetente,
            to: [email],
            subject: 'Redefinição de senha do Tatame',
            text: `Para escolher uma nova senha, abra este link em até 15 minutos:\n\n${link}\n\nSe você não pediu a alteração, ignore este e-mail.`,
          }),
          signal: AbortSignal.timeout(1200),
        });
      } catch (erro) {
        throw new ErroEnvioRecuperacao(
          erro instanceof Error && (erro.name === 'TimeoutError' || erro.name === 'AbortError') ? 'tempo_esgotado' : 'conexao',
        );
      }
      if (!response.ok) throw new ErroEnvioRecuperacao('resposta_provedor', response.status);
    },
  };
}
