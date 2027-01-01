import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import type { Aluno } from '@tatame/shared';
import { PrismaRepository, SqliteRepository, type Repository } from './repository.js';
import { configurarLembretes, processarLembretes, transporteMeta, transporteWaha, type TransporteLembrete } from './modules/whatsapp/mensalidades.js';

const dia = '2026-12-12';
const iso = dia + 'T12:00:00Z';
const telefone = '5511988880000';

async function preparar(repo: Repository, dados: Partial<Aluno> = {}, vencimento = dia, pagamento: string | null = null) {
  const aluno = await repo.insert('Aluno', {
    id: randomUUID(), nome: 'Aluna fictícia', telefone: '(11) 98888-0000',
    email: randomUUID() + '@teste.invalid', dataNascimento: '1990-01-01', faixa: 'Branca',
    dataMatricula: '2020-01-01', situacao: 'ativo', criadoEm: iso, ...dados,
  });
  const mensalidade = await repo.insert('Mensalidade', {
    id: randomUUID(), alunoId: aluno.id, competencia: '2026-12', dataVencimento: vencimento,
    dataPagamento: pagamento, criadoEm: iso, valorCentavos: 10000,
  });
  return { aluno, mensalidade };
}

function simulacao() {
  const consultas: string[] = [], mensagens: string[] = [];
  const transporte: TransporteLembrete = {
    nome: 'waha',
    async resolver(numero) {
      consultas.push(numero);
      return { destino: numero + '@c.us' };
    },
    async enviar(destino, texto) {
      mensagens.push(destino + ' ' + texto);
      return { situacao: 'aceito', motivo: null };
    },
  };
  return { consultas, mensagens, config: { transporte, autorizacoes: {} as Record<string, string>, origemApp: 'https://tatame.test' } };
}

test('seleciona vencimentos do dia e pula pagamentos, bolsistas, inativos, números alterados e cadastros sem autorização', async t => {
  const repo = new SqliteRepository(':memory:');
  t.after(() => repo.close());
  const { aluno, mensalidade } = await preparar(repo);
  const { mensagens, config } = simulacao();
  const outros = [
    await preparar(repo, {}, '2026-12-11'), await preparar(repo, {}, '2026-12-13'), await preparar(repo, {}, dia, dia),
    await preparar(repo, { bolsista: true }), await preparar(repo, { situacao: 'inativo' }),
    await preparar(repo, { telefone: '11977770000' }), await preparar(repo, { dataNascimento: '2020-01-01' }),
  ];
  for (const autorizado of [aluno, ...outros.map(outro => outro.aluno)]) config.autorizacoes[autorizado.id] = telefone;
  await preparar(repo);
  await Promise.all([processarLembretes(repo, config, dia), processarLembretes(repo, config, dia)]);
  await processarLembretes(repo, config, dia);
  assert.equal(mensagens.length, 1);
  assert.match(mensagens[0], /vence hoje.*https:\/\/tatame\.test/);
  assert.equal((await repo.get('LembreteMensalidade', mensalidade.id))?.situacao, 'aceito');
});

test('usa o telefone do responsável vinculado e cancela se o pagamento for registrado durante a consulta', async t => {
  const repo = new SqliteRepository(':memory:');
  t.after(() => repo.close());
  const { aluno, mensalidade } = await preparar(repo, { dataNascimento: '2020-01-01', telefone: '11977770000' });
  const usuarioId = randomUUID();
  await repo.insert('Usuario', {
    id: usuarioId, nome: 'Responsável fictício', email: 'responsavel@teste.invalid', perfil: 'responsavel',
    alunoId: null, senhaHash: null, conviteHash: null, conviteExpiraEm: null, criadoEm: iso,
  });
  await repo.insert('ResponsavelAluno', {
    id: randomUUID(), alunoId: aluno.id, usuarioId, telefone: '(11) 98888-0000', parentesco: 'Responsável',
    tipoVinculo: 'responsavel', criadoEm: iso, atualizadoEm: iso,
  });
  const { consultas, mensagens, config } = simulacao();
  config.autorizacoes[aluno.id] = telefone;
  const consulta = config.transporte.resolver;
  config.transporte.resolver = async numero => {
    await repo.update('Mensalidade', mensalidade.id, { dataPagamento: dia });
    return consulta(numero);
  };
  await processarLembretes(repo, config, dia);
  assert.deepEqual(consultas, [telefone]);
  assert.deepEqual(mensagens, []);
  assert.equal(await repo.get('LembreteMensalidade', mensalidade.id), null);
});

test('WAHA resolve o chat privado e a perda de resposta após o POST impede uma duplicata', async t => {
  const repo = new SqliteRepository(':memory:');
  t.after(() => repo.close());
  const { aluno, mensalidade } = await preparar(repo);
  let envios = 0;
  const fakeFetch: typeof fetch = async (input, init) => {
    const url = new URL(String(input));
    assert.equal(new Headers(init?.headers).get('X-Api-Key'), 'chave-ficticia');
    if (url.pathname === '/api/contacts/check-exists') {
      assert.equal(url.searchParams.get('phone'), telefone);
      return Response.json({ numberExists: true, chatId: '12345@lid' });
    }
    assert.equal(url.pathname, '/api/sendText');
    assert.equal(JSON.parse(String(init?.body)).chatId, '12345@lid');
    envios++;
    throw new Error('Timeout simulado');
  };
  const config = {
    origemApp: 'https://tatame.test', autorizacoes: { [aluno.id]: telefone },
    transporte: transporteWaha('http://waha.test', 'chave-ficticia', 'default', fakeFetch),
  };
  await processarLembretes(repo, config, dia);
  await processarLembretes(repo, config, dia);
  assert.equal(envios, 1);
  assert.equal((await repo.get('LembreteMensalidade', mensalidade.id))?.situacao, 'indeterminado');
});

test('envio fica desligado por padrão e exige configuração de piloto válida', () => {
  assert.equal(configurarLembretes({}), null);
  assert.throws(() => configurarLembretes({
    WHATSAPP_LEMBRETES: 'true', APP_ORIGIN: 'https://tatame.test', WAHA_URL: 'http://waha.test',
    WAHA_API_KEY: 'chave-ficticia-para-testes-123456', WHATSAPP_DESTINATARIOS: '{"incorreto":"11988880100"}',
  }));
});

const metaConfig = { versao: 'v27.0', telefoneId: '123456789', token: 'token_ficticio_suficientemente_longo', modelo: 'lembrete_mensalidade_tatame', origemApp: 'https://tatame.test' };

test('Meta envia o modelo oficial em português apenas uma vez por mensalidade e preserva o histórico', async t => {
  const repo = new SqliteRepository(':memory:');
  t.after(() => repo.close());
  const { aluno, mensalidade } = await preparar(repo);
  let envios = 0;
  const fakeFetch: typeof fetch = async (input, init) => {
    envios++;
    assert.equal(String(input), 'https://graph.facebook.com/v27.0/123456789/messages');
    assert.equal(new Headers(init?.headers).get('Authorization'), `Bearer ${metaConfig.token}`);
    assert.equal(init?.redirect, 'error');
    assert.deepEqual(JSON.parse(String(init?.body)), {
      messaging_product: 'whatsapp', recipient_type: 'individual', to: telefone, type: 'template',
      template: { name: metaConfig.modelo, language: { code: 'pt_BR' }, components: [{ type: 'body', parameters: [{ type: 'text', text: metaConfig.origemApp }] }] },
    });
    return Response.json({ messages: [{ id: 'wamid.ficticio' }] });
  };
  const config = { origemApp: metaConfig.origemApp, autorizacoes: { [aluno.id]: telefone }, transporte: transporteMeta(metaConfig, fakeFetch) };
  await Promise.all([processarLembretes(repo, config, dia), processarLembretes(repo, config, dia)]);
  await processarLembretes(repo, config, dia);
  assert.equal(envios, 1);
  const registro = await repo.get('LembreteMensalidade', mensalidade.id);
  assert.equal(registro?.provedor, 'meta');
  assert.equal(registro?.situacao, 'aceito');
});

test('Meta diferencia uma rejeição, uma resposta ambígua e um aceite sem identificador', async () => {
  const respostas = [new Response(null, { status: 401 }), new Response(null, { status: 503 }), Response.json({ messages: [] })];
  const transporte = transporteMeta(metaConfig, async () => respostas.shift()!);
  assert.deepEqual(await transporte.resolver('123'), { motivo: 'numero_invalido' });
  assert.deepEqual(await transporte.resolver(telefone), { destino: telefone });
  assert.deepEqual(await transporte.enviar(telefone, ''), { situacao: 'falhou', motivo: 'envio_http_401' });
  assert.deepEqual(await transporte.enviar(telefone, ''), { situacao: 'indeterminado', motivo: 'envio_http_503' });
  assert.deepEqual(await transporte.enviar(telefone, ''), { situacao: 'indeterminado', motivo: 'envio_sem_identificador' });
  const semResposta = transporteMeta(metaConfig, async () => { throw new Error('rede'); });
  assert.deepEqual(await semResposta.enviar(telefone, ''), { situacao: 'indeterminado', motivo: 'envio_sem_resposta' });
});

test('configuração oficial exige os dados da Meta e não recorre ao WAHA quando incompleta', () => {
  const env = { WHATSAPP_LEMBRETES: 'true', APP_ORIGIN: 'https://tatame.test', WHATSAPP_PROVEDOR: 'meta',
    META_WHATSAPP_VERSAO: metaConfig.versao, META_WHATSAPP_TELEFONE_ID: metaConfig.telefoneId,
    META_WHATSAPP_TOKEN: metaConfig.token, META_WHATSAPP_MODELO: metaConfig.modelo };
  assert.equal(configurarLembretes(env)?.transporte.nome, 'meta');
  assert.throws(() => configurarLembretes({ ...env, META_WHATSAPP_TOKEN: '' }));
  assert.throws(() => configurarLembretes({ ...env, META_WHATSAPP_VERSAO: 'https://teste.invalid' }));
  assert.equal(configurarLembretes({ ...env, WHATSAPP_LEMBRETES: 'false' }), null);
});

test('PostgreSQL aplica a migração privada e reserva o lembrete uma vez', { timeout: 90000 }, async t => {
  const db = await PGlite.create();
  let limpar = () => db.close();
  t.after(() => limpar());
  await db.exec('CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE TABLE "_prisma_migrations" (id TEXT PRIMARY KEY);');
  const base = new URL('../../../prisma/migrations/', import.meta.url);
  for (const dir of readdirSync(base).filter(nome => /^\d/.test(nome)).sort()) {
    await db.exec(readFileSync(new URL(dir + '/migration.sql', base), 'utf8'));
  }
  const { rows } = await db.query<{ acesso: boolean }>(`SELECT has_table_privilege('anon', '"LembreteMensalidade"', 'SELECT') AS acesso`);
  assert.equal(rows[0].acesso, false);
  const servidor = new PGLiteSocketServer({ db, host: '127.0.0.1', port: 0, maxConnections: 1 });
  await servidor.start();
  const repo = new PrismaRepository('postgresql://postgres@' + servidor.getServerConn() + '/postgres');
  limpar = async () => { await repo.close(); await servidor.stop(); await db.close(); };
  const { aluno, mensalidade } = await preparar(repo, { faixa: 'Adulto Faixa Branca' });
  const { mensagens, config } = simulacao();
  config.autorizacoes[aluno.id] = telefone;
  await processarLembretes(repo, config, dia);
  await processarLembretes(repo, config, dia);
  assert.equal(mensagens.length, 1);
  assert.equal((await repo.get('LembreteMensalidade', mensalidade.id))?.situacao, 'aceito');
});
