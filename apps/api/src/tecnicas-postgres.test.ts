import { it } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import type { VideoTecnica } from '@tatame/shared';
import { PrismaRepository } from './repository.js';
import { today } from './domain.js';

// PostgreSQL WASM descartável + protocolo pg real; nunca lê DATABASE_URL/.env.
// PGlite não substitui uma prova de concorrência entre processos PostgreSQL.
it('repositório Prisma de técnicas: migração, atomicidade e processamento sem duplicação', { timeout: 90000 }, async t => {
  const db = await PGlite.create();
  let cleanup = () => db.close();
  t.after(() => cleanup());
  await db.exec('CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE TABLE "_prisma_migrations" (id TEXT PRIMARY KEY);');
  const migrations = new URL('../../../prisma/migrations/', import.meta.url);
  // Limita a prova ao histórico desta entrega; migrações futuras têm testes próprios.
  const ultima = '20261210174448_notificacoes_tecnicas';
  const nomes = readdirSync(migrations).filter(nome => /^\d/.test(nome) && nome < ultima).sort();
  for (const nome of nomes) await db.exec(readFileSync(new URL(`${nome}/migration.sql`, migrations), 'utf8'));
  await db.exec(readFileSync(new URL('20261221090000_professores/migration.sql',migrations),'utf8'));
  // Compatibilidade do cliente Prisma atual; a migração específica mantém sua prova acima.
  await db.exec(readFileSync(new URL('20270101090000_permissoes_instrutor/migration.sql',migrations),'utf8'));
  const server = new PGLiteSocketServer({ db, host: '127.0.0.1', port: 0, maxConnections: 1 });
  await server.start();
  const repo = new PrismaRepository(`postgresql://postgres@${server.getServerConn()}/postgres`);
  cleanup = async () => { await repo.close(); await server.stop(); await db.close(); };
  const timestamp = new Date().toISOString();
  const hoje = today();
  const autorId = randomUUID();
  const alunoId = randomUUID();
  const usuarioId = randomUUID();
  const video = (dados: Partial<VideoTecnica> = {}): VideoTecnica => ({
    id: randomUUID(), titulo: 'Técnica de teste', descricao: '', semana: hoje,
    tipoTreino: 'Com kimono', url: 'https://youtu.be/abcdefghijk', publicado: true,
    criadoEm: timestamp, atualizadoEm: timestamp, ...dados,
  });
  const total = async (table: string) => (await db.query<{ n: number }>(`SELECT count(*)::int AS n FROM "${table}"`)).rows[0].n;
  const config = (ativa: boolean) => ({id:'principal',ativa,valorMensalCentavos:1000,instrucoes:'',atualizadoEm:timestamp});
  await repo.insert('Usuario', {id:autorId,nome:'Professor QA',email:'professor@teste.invalid',perfil:'admin',alunoId:null,senhaHash:null,conviteHash:null,conviteExpiraEm:null,criadoEm:timestamp});
  const legado = video();
  await repo.insert('VideoTecnica', legado);

  await t.test('migração preserva vídeos antigos, não cria avisos retroativos e bloqueia acesso público', async () => {
    await db.exec(readFileSync(new URL(`${ultima}/migration.sql`, migrations), 'utf8'));
    assert.deepEqual(await repo.get('VideoTecnica', legado.id), legado);
    assert.equal(await total('NotificacaoTecnica'), 0);
    assert.equal((await db.query<{ rls: boolean }>('SELECT relrowsecurity AS rls FROM pg_class WHERE oid=\'"NotificacaoTecnica"\'::regclass')).rows[0].rls, true);
    for (const role of ['anon', 'authenticated', 'service_role']) {
      await db.exec(`SET ROLE ${role}`);
      try { await assert.rejects(db.query('SELECT * FROM "NotificacaoTecnica"'), /permission denied/); }
      finally { await db.exec('RESET ROLE'); }
    }
  });
  await repo.insert('Aluno', {id:alunoId,nome:'Aluno QA',email:'aluno@teste.invalid',telefone:'11999999999',dataNascimento:'2000-01-01',faixa:'Branca',situacao:'ativo',dataMatricula:'2020-01-01',criadoEm:timestamp});
  await repo.insert('Usuario', {id:usuarioId,nome:'Aluno QA',email:'aluno@teste.invalid',perfil:'aluno',alunoId,senhaHash:null,conviteHash:null,conviteExpiraEm:null,criadoEm:timestamp});
  await repo.saveConfiguracaoTecnicas(config(true));

  await t.test('rascunho não avisa; publicação gera um único comunicado mesmo após editar/republicar', async () => {
    const row = video({publicado:false});
    await repo.saveVideoTecnica(row, autorId, true);
    assert.equal(await total('NotificacaoTecnica'), 0);
    await repo.saveVideoTecnica({...row,publicado:true}, autorId, false);
    assert.equal(await total('ComunicadoAluno'), 1);
    assert.equal(await total('EntregaComunicado'), 1);
    await repo.saveVideoTecnica({...row,publicado:true,titulo:'Título editado'}, autorId, false);
    await repo.saveVideoTecnica(row, autorId, false);
    await repo.saveVideoTecnica({...row,publicado:true}, autorId, false);
    await repo.processarComunicadosTecnicas(hoje, timestamp);
    assert.equal(await total('LoteComunicado'), 1);
    const [comunicado] = await repo.list('ComunicadoAluno');
    assert.equal(comunicado.alunoId, alunoId);
    assert.equal(comunicado.destinatarioId, usuarioId);
    assert.equal(comunicado.resposta, null);
    assert.equal(await total('AcessoTecnicas'), 0);
    assert.equal(await total('Mensalidade'), 0);
  });

  await t.test('publicação futura e biblioteca desativada aguardam a data/ativação', async () => {
    const antes = await total('LoteComunicado');
    const futuro = video({semana:'2099-01-01'});
    await repo.saveVideoTecnica(futuro, autorId, true);
    await repo.processarComunicadosTecnicas(hoje, timestamp);
    assert.equal(await total('LoteComunicado'), antes);
    await repo.saveConfiguracaoTecnicas(config(false));
    const desativado = video();
    await repo.saveVideoTecnica(desativado, autorId, true);
    await repo.processarComunicadosTecnicas('2099-01-01', timestamp);
    assert.equal(await total('LoteComunicado'), antes);
    await repo.saveConfiguracaoTecnicas(config(true));
    assert.equal(await total('LoteComunicado'), antes + 1);
    await repo.processarComunicadosTecnicas('2099-01-01', timestamp);
    await repo.processarComunicadosTecnicas('2099-01-01', timestamp);
    assert.equal(await total('LoteComunicado'), antes + 2);
  });

  await t.test('falha na entrega desfaz vídeo, fila, lote e comunicado; nova tentativa funciona', async () => {
    const antes = await Promise.all(['VideoTecnica','NotificacaoTecnica','LoteComunicado','ComunicadoAluno','EntregaComunicado'].map(total));
    await db.exec(`CREATE FUNCTION falhar_entrega_qa() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'Falha QA de entrega'; END $$;
      CREATE TRIGGER falhar_entrega_qa BEFORE INSERT ON "EntregaComunicado" FOR EACH ROW EXECUTE FUNCTION falhar_entrega_qa();`);
    const row = video();
    try { await assert.rejects(repo.saveVideoTecnica(row, autorId, true), /Falha QA de entrega/); }
    finally { await db.exec('DROP TRIGGER falhar_entrega_qa ON "EntregaComunicado"; DROP FUNCTION falhar_entrega_qa();'); }
    assert.deepEqual(await Promise.all(['VideoTecnica','NotificacaoTecnica','LoteComunicado','ComunicadoAluno','EntregaComunicado'].map(total)), antes);
    await repo.saveVideoTecnica(row, autorId, true);
    assert.equal(await total('LoteComunicado'), antes[2] + 1);
  });

  await t.test('vídeo inexistente retorna 404 e autor inválido reverte a publicação', async () => {
    const row = video();
    await assert.rejects(repo.saveVideoTecnica(row, autorId, false), {status:404});
    await assert.rejects(repo.saveVideoTecnica(row, randomUUID(), true));
    assert.equal(await repo.get('VideoTecnica', row.id), null);
  });

  await t.test('exclusão de comunicado não reenvia aviso; excluir vídeo remove sua fila', async () => {
    const row = video({titulo:'Técnica para exclusão'});
    await repo.saveVideoTecnica(row, autorId, true);
    const comunicado = (await repo.list('ComunicadoAluno')).find(c => c.titulo === `Nova técnica: ${row.titulo}`)!;
    const entrega = (await repo.list('EntregaComunicado')).find(e => e.comunicadoId === comunicado.id)!;
    await repo.excluirComunicadoEquipe(entrega.loteId);
    const antes = await total('LoteComunicado');
    await repo.processarComunicadosTecnicas('2099-01-01', timestamp);
    assert.equal(await total('LoteComunicado'), antes);
    await repo.remove('VideoTecnica', row.id);
    assert.equal((await db.query('SELECT * FROM "NotificacaoTecnica" WHERE "videoId"=$1', [row.id])).rows.length, 0);
  });
});
