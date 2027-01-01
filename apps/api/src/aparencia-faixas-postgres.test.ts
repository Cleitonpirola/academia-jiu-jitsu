import { it } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { aparenciaFaixa, type FaixaGraduacao } from '@tatame/shared';
import { PrismaRepository } from './repository.js';

// Banco PostgreSQL WASM descartável; não lê ambientes/conexões do proprietário.
it('Prisma preserva faixas anteriores e grava aparência explícita na mesma transação do catálogo', {timeout:90000}, async t => {
  const db=await PGlite.create();
  let cleanup=()=>db.close();t.after(()=>cleanup());
  await db.exec('CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE TABLE "_prisma_migrations" (id TEXT PRIMARY KEY);');
  const base=new URL('../../../prisma/migrations/',import.meta.url),ultima='20261211010000_aparencia_faixas';
  for(const nome of readdirSync(base).filter(n=>/^\d/.test(n)&&n<ultima).sort()) {
    await db.exec(readFileSync(new URL(`${nome}/migration.sql`,base),'utf8'));
  }
  const anteriores=(await db.query<Record<string,unknown>>('SELECT * FROM "FaixaGraduacao" ORDER BY id')).rows;
  await db.exec(readFileSync(new URL(`${ultima}/migration.sql`,base),'utf8'));
  const atuais=(await db.query<Record<string,unknown>>('SELECT * FROM "FaixaGraduacao" ORDER BY id')).rows;
  assert.deepEqual(atuais.map(({padraoVisual,corDetalhe,...row})=>row),anteriores);
  assert.ok(atuais.every(f=>f.padraoVisual===null&&f.corDetalhe===null));
  assert.equal((await db.query<{relrowsecurity:boolean}>(`SELECT relrowsecurity FROM pg_class WHERE relname='FaixaGraduacao'`)).rows[0].relrowsecurity,true);
  // O cliente gerado inclui o estado de professores; manter a fixture de Usuario compatível.
  await db.exec(readFileSync(new URL('20261221090000_professores/migration.sql',base),'utf8'));
  // Compatibilidade do cliente Prisma atual; a migração específica mantém sua prova acima.
  await db.exec(readFileSync(new URL('20270101090000_permissoes_instrutor/migration.sql',base),'utf8'));
  const server=new PGLiteSocketServer({db,host:'127.0.0.1',port:0,maxConnections:1});await server.start();
  const repo=new PrismaRepository(`postgresql://postgres@${server.getServerConn()}/postgres`);
  cleanup=async()=>{await repo.close();await server.stop();await db.close();};
  const now=new Date().toISOString();
  const faixa:FaixaGraduacao={id:randomUUID(),nome:'Faixa de teste PostgreSQL',chave:'faixa de teste postgresql',cor:'#123456',ordem:0,situacao:'ativo',criadoEm:now,atualizadoEm:now,padraoVisual:'listra',corDetalhe:'#ABCDEF'};
  await repo.saveCatalogoGraduacao({tipo:'faixa',row:faixa,create:true});
  let salva=(await repo.get('FaixaGraduacao',faixa.id))!;
  assert.equal(salva.corDetalhe,faixa.corDetalhe);assert.equal(salva.padraoVisual,'listra');
  const graus=(await repo.list('GrauFaixa')).filter(g=>g.faixaId===faixa.id);
  await repo.saveCatalogoGraduacao({tipo:'faixa',row:{...salva,nome:'Nome renomeado',chave:'nome renomeado',padraoVisual:'blocos'},create:false});
  salva=(await repo.get('FaixaGraduacao',faixa.id))!;
  assert.ok(aparenciaFaixa(salva).fundo?.startsWith('repeating-linear-gradient'));
  assert.deepEqual((await repo.list('GrauFaixa')).filter(g=>g.faixaId===faixa.id),graus);
  await assert.rejects(db.exec(`UPDATE "FaixaGraduacao" SET "padraoVisual"='invalido'`));
  await assert.rejects(db.exec(`UPDATE "FaixaGraduacao" SET "corDetalhe"='red'`));
  await repo.saveCatalogoGraduacao({tipo:'excluir',tabela:'FaixaGraduacao',id:faixa.id});
  assert.equal(await repo.get('FaixaGraduacao',faixa.id),null);
});
