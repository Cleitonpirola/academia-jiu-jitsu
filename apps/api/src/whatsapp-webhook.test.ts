import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';
import express from 'express';
import supertest from 'supertest';
import { createApp } from './app.js';
import { SqliteRepository } from './repository.js';
import { configurarWebhook, referenciaMensagemMeta, webhookRouter, type ConfiguracaoWebhook, type RetornoMeta } from './modules/whatsapp/webhook.js';

const config: ConfiguracaoWebhook = { verificacao: 'ficticio_verificacao_' + 'x'.repeat(32), segredoApp: 'a'.repeat(32), telefoneId: '123456789' };
const rota = '/api/whatsapp/webhook';
const assinatura = (body: string, segredo = config.segredoApp) => 'sha256=' + createHmac('sha256', segredo).update(body).digest('hex');
const payload = (status = 'delivered', phone = config.telefoneId) => ({ object: 'whatsapp_business_account', entry: [{ id: '12345', changes: [{ field: 'messages', value: {
  metadata: { phone_number_id: phone, display_phone_number: '5511988880000' },
  statuses: [{ id: 'wamid.ficticio', status, timestamp: '1798033740', recipient_id: '5511988880000',
    errors: status === 'failed' ? [{ code: 130497, title: 'informação que não deve entrar nos logs' }] : undefined }],
} }] }] });
function preparar(registrar?: (retorno: RetornoMeta) => void) {
  const retornos: RetornoMeta[] = [];
  const app = express();
  app.use(rota, webhookRouter(config, registrar ?? (r => { retornos.push(r); })));
  const client = supertest(app);
  const enviar = (body: string, sig = assinatura(body)) => client.post(rota).set('Content-Type', 'application/json').set('X-Hub-Signature-256', sig).send(body);
  return { retornos, client, enviar };
}

test('Meta verifica o endpoint público sem login e recebe somente o desafio, sem afetar autorização do restante da API', async t => {
  const repo = new SqliteRepository(':memory:');
  t.after(() => repo.close());
  const client = supertest(createApp(repo, { whatsappWebhook: config, serveFrontend: false, agendaAutomatica: false }));
  await client.get(rota).query({ 'hub.mode': 'subscribe', 'hub.verify_token': config.verificacao, 'hub.challenge': '1158201444' })
    .expect(200, '1158201444').expect('Content-Type', /text\/plain/).expect('Cache-Control', 'no-store');
  for (const query of [{}, { 'hub.mode': 'subscribe', 'hub.verify_token': 'incorreto', 'hub.challenge': '123' },
    { 'hub.mode': 'subscribe', 'hub.verify_token': config.verificacao },
    { 'hub.mode': 'subscribe', 'hub.verify_token': [config.verificacao, config.verificacao], 'hub.challenge': '123' }]) {
    await client.get(rota).query(query).expect(403);
  }
  const body = JSON.stringify(payload());
  await client.post(rota).set('Content-Type', 'application/json').set('X-Hub-Signature-256', assinatura(body)).send(body).expect(200);
  await client.get('/api/alunos').expect(401);
  const mutation = await client.post('/api/alunos').send({ nome: 'não autorizado' });
  assert.ok([401, 403].includes(mutation.status));
  assert.deepEqual(await repo.list('LembreteMensalidade'), []);
  assert.deepEqual(await repo.list('Mensalidade'), []);
});

test('assinatura é validada nos bytes originais antes do JSON e não pode usar token de acesso/verificação', async () => {
  const { enviar, retornos, client } = preparar();
  const body = JSON.stringify(payload(), null, 2);
  await enviar(body).expect(200);
  assert.equal(retornos.length, 1);
  for (const sig of ['', 'sha256=abc', assinatura(body, config.verificacao), assinatura(body + ' '), 'sha256=' + '0'.repeat(64)]) {
    await enviar(body, sig).expect(403);
  }
  await enviar('{ inválido', assinatura('{ inválido')).expect(400);
  await enviar('{ inválido', assinatura(body)).expect(403);
  await client.post(rota).set('Content-Type', 'text/plain').send(body).expect(415);
  await client.post(rota).set('Content-Type', 'application/json').set('Content-Encoding', 'gzip').send(body).expect(415);
  await enviar(' '.repeat(1024 * 1024 + 1)).expect(413);
  assert.equal(retornos.length, 1);
});

test('retornos em lote preservam entrega/leitura/falha, deduplicam e omitem telefone, conteúdo e texto de erro', async () => {
  const { enviar, retornos } = preparar();
  for (const status of ['delivered', 'sent', 'read', 'failed']) {
    const body = JSON.stringify(payload(status));
    await enviar(body).expect(200);
    await enviar(body).expect(200);
  }
  assert.deepEqual(retornos.map(r => r.situacao), ['delivered', 'sent', 'read', 'failed']);
  assert.equal(retornos[0].mensagem, referenciaMensagemMeta('wamid.ficticio'));
  assert.deepEqual(retornos[3].erros, [130497]);
  assert.ok(retornos.every(r => !Number.isNaN(Date.parse(r.ocorridoEm))));
  assert.doesNotMatch(JSON.stringify(retornos), /5511988880000|wamid\.|informação|recipient|segredo/);
  const lote = payload();
  lote.entry[0].changes[0].value.statuses.push({ ...lote.entry[0].changes[0].value.statuses[0], id: 'wamid.outra' });
  await enviar(JSON.stringify(lote)).expect(200);
  assert.equal(retornos.length, 5);
});

test('ignora outro número e mensagens recebidas; lote inválido não registra resultados parciais', async () => {
  const { enviar, retornos } = preparar();
  await enviar(JSON.stringify(payload('delivered', '987654321'))).expect(200);
  await enviar(JSON.stringify({ object: 'whatsapp_business_account', entry: [{ changes: [{ field: 'messages', value: { metadata: { phone_number_id: config.telefoneId }, messages: [{ text: { body: 'mensagem privada' } }] } }] }] })).expect(200);
  const invalido = payload();
  invalido.entry[0].changes[0].value.statuses.push({ ...invalido.entry[0].changes[0].value.statuses[0], timestamp: '999999999999' });
  await enviar(JSON.stringify(invalido)).expect(400);
  await enviar(JSON.stringify({ ...payload(), object: 'outro' })).expect(400);
  assert.equal(retornos.length, 0);
});

test('falha de registro não é confirmada nem deduplicada como sucesso, permitindo reenvio da Meta', async () => {
  let chamadas = 0;
  const { enviar } = preparar(() => { if (++chamadas === 1) throw new Error('falha fictícia'); });
  const body = JSON.stringify(payload());
  await enviar(body).expect(500);
  await enviar(body).expect(200);
  await enviar(body).expect(200);
  assert.equal(chamadas, 2);
});

test('webhook desativado responde 503 e exige segredo do aplicativo, token próprio e Phone Number ID', async () => {
  assert.equal(configurarWebhook({}), null);
  const env = { META_WHATSAPP_WEBHOOK_TOKEN: config.verificacao, META_APP_SECRET: config.segredoApp, META_WHATSAPP_TELEFONE_ID: config.telefoneId };
  assert.deepEqual(configurarWebhook(env), config);
  for (const alteracao of [{ META_APP_SECRET: '' }, { META_APP_SECRET: 'token_de_acesso_'.repeat(20) }, { META_WHATSAPP_WEBHOOK_TOKEN: 'curto' }, { META_WHATSAPP_TELEFONE_ID: '' }]) {
    assert.equal(configurarWebhook({ ...env, ...alteracao }), null);
  }
  const app = express(); app.use(rota, webhookRouter(null));
  await supertest(app).get(rota).expect(503);
  await supertest(app).post(rota).send(payload()).expect(503);
});
