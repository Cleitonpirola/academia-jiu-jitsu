import {it} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {migrateSqlite,sqliteMigrations} from './database/sqlite/migrate.js';

it('SQLite acrescenta permissões sem liberar extras ou alterar contas e sessões anteriores',()=>{
 const db=new DatabaseSync(':memory:');try{
  migrateSqlite(db,undefined,sqliteMigrations.slice(0,34));
  db.exec("INSERT INTO Usuario(id,nome,email,perfil,criadoEm) VALUES('i','Instrutor','i@teste.invalid','professor','2026-12-01')");
  db.exec("INSERT INTO Sessao(id,usuarioId,tokenHash,credencialHash,expiraEm,criadoEm) VALUES('s','i','token','hash','2099-01-01','2026-12-01')");
  const sessoes=db.prepare('SELECT * FROM Sessao').all();
  const antes=db.prepare('SELECT * FROM Usuario').all().map(row=>({...row}));
  assert.deepEqual(migrateSqlite(db).applied,[35]);
  assert.deepEqual(db.prepare('SELECT * FROM Usuario').all().map(({permissoesInstrutor,...row})=>row),antes);
  assert.deepEqual(db.prepare('SELECT * FROM Sessao').all(),sessoes);
  assert.equal(db.prepare('SELECT permissoesInstrutor FROM Usuario').get()?.permissoesInstrutor,null);
  assert.deepEqual(migrateSqlite(db).applied,[]);
 }finally{db.close();}
});

it('PostgreSQL preserva conta e RLS e persiste permissões opcionais',{timeout:90000},async()=>{
 const db=await PGlite.create();try{
  await db.exec('CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE TABLE "_prisma_migrations" (id TEXT PRIMARY KEY);');
  const base=new URL('../../../prisma/migrations/',import.meta.url),nova='20270101090000_permissoes_instrutor';
  for(const nome of readdirSync(base).filter(n=>/^\d/.test(n)&&n<nova).sort())await db.exec(readFileSync(new URL(nome+'/migration.sql',base),'utf8'));
  await db.exec(`INSERT INTO "Usuario"(id,nome,email,perfil,"criadoEm") VALUES('00000000-0000-4000-8000-000000000001','Instrutor','i@teste.invalid','professor','2026-12-01')`);
  const antes=(await db.query('SELECT * FROM "Usuario"')).rows;
  await db.exec(readFileSync(new URL(nova+'/migration.sql',base),'utf8'));
  const depois=(await db.query<Record<string,unknown>>('SELECT * FROM "Usuario"')).rows;
  assert.deepEqual(depois.map(({permissoesInstrutor,...row})=>row),antes);
  assert.equal(depois[0].permissoesInstrutor,null);
  const {rows:[rls]}=await db.query<{rls:boolean;publico:boolean}>(`SELECT relrowsecurity rls,has_table_privilege('anon','public."Usuario"','SELECT') publico FROM pg_class WHERE oid='public."Usuario"'::regclass`);
  assert.equal(rls.rls,true);assert.equal(rls.publico,false);
  const dados=JSON.stringify({alunos:false,graduacoes:true,treinos:false});
  await db.query('UPDATE "Usuario" SET "permissoesInstrutor"=$1',[dados]);
  assert.equal((await db.query<{permissoesInstrutor:string}>('SELECT "permissoesInstrutor" FROM "Usuario"')).rows[0].permissoesInstrutor,dados);
 }finally{await db.close();}
});
