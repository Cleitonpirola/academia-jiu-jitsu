import assert from 'node:assert/strict';
import { it } from 'node:test';
import { configurarEmailRecuperacao, diagnosticoRecuperacao, ErroEnvioRecuperacao } from './modules/auth/recuperacao.js';

const env = { RESEND_API_KEY: 'chave-ficticia', RESEND_FROM: 'Tatame <remetente@teste.invalid>', PASSWORD_RESET_ORIGIN: 'https://tatame.example' };
const email = 'destinatario@teste.invalid';
const link = 'https://tatame.example/#redefinir=token-ficticio';

it('envia uma vez ao provedor sem consultar o corpo da resposta', async t => {
  const enviar = t.mock.method(globalThis, 'fetch', async (url: Parameters<typeof fetch>[0], options?: RequestInit) => {
    assert.equal(url, 'https://api.resend.com/emails');
    assert.equal(options?.method, 'POST');
    assert.equal(JSON.parse(String(options?.body)).text.includes(link), true);
    return new Response(null, { status: 200 });
  });
  await configurarEmailRecuperacao(env)!.enviar(email, link);
  assert.equal(enviar.mock.callCount(), 1);
});

it('registra apenas status para rejeições do provedor, sem mensagem, corpo ou dados do pedido', async t => {
  let status = 401;
  const enviar = t.mock.method(globalThis, 'fetch', async () => new Response(`segredo ${email} ${link}`, { status }));
  for (status of [400, 401, 403, 429, 500]) {
    await assert.rejects(configurarEmailRecuperacao(env)!.enviar(email, link), erro => {
      assert.deepEqual(diagnosticoRecuperacao(erro), { etapa: 'envio', codigo: 'resposta_provedor', status });
      assert.equal(String(erro).includes('segredo'), false);
      return true;
    });
  }
  assert.equal(enviar.mock.callCount(), 5);
});

it('distingue tempo esgotado de conexão e descarta a mensagem original', async t => {
  let nome = 'TimeoutError';
  t.mock.method(globalThis, 'fetch', async () => {
    const erro = new Error(`segredo ${email} ${link}`);
    erro.name = nome;
    throw erro;
  });
  for (const [tipo, codigo] of [['TimeoutError', 'tempo_esgotado'], ['AbortError', 'tempo_esgotado'], ['TypeError', 'conexao']]) {
    nome = tipo;
    await assert.rejects(configurarEmailRecuperacao(env)!.enviar(email, link), erro => {
      assert.deepEqual(diagnosticoRecuperacao(erro), { etapa: 'envio', codigo });
      assert.equal(String(erro), 'ErroEnvioRecuperacao: Serviço de e-mail indisponível.');
      return true;
    });
  }
});

it('identifica espaços nas pontas e quebras de linha na configuração sem enviar nem registrar valores', async t => {
  const enviar = t.mock.method(globalThis, 'fetch', async () => new Response());
  for (const configuracao of [
    { ...env, RESEND_API_KEY: ' chave-ficticia' },
    { ...env, RESEND_API_KEY: 'chave-ficticia\n' },
    { ...env, RESEND_FROM: 'Tatame\r\nremetente@teste.invalid' },
  ]) {
    await assert.rejects(configurarEmailRecuperacao(configuracao)!.enviar(email, link), erro => {
      assert.deepEqual(diagnosticoRecuperacao(erro), { etapa: 'envio', codigo: 'configuracao' });
      return true;
    });
  }
  assert.equal(enviar.mock.callCount(), 0);
});

it('diagnóstico de erro desconhecido não inclui mensagem, stack, destinatário ou link', () => {
  assert.deepEqual(diagnosticoRecuperacao(new Error(`segredo ${email} ${link}`)), { etapa: 'processamento' });
  assert.deepEqual(diagnosticoRecuperacao(new ErroEnvioRecuperacao('conexao')), { etapa: 'envio', codigo: 'conexao' });
});
