import {it} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {PGLiteSocketServer} from '@electric-sql/pglite-socket';
import {PrismaRepository} from './repository.js';
import {today} from './domain.js';
import {ADMIN_INICIAL_ID} from './modules/auth/routes.js';

import {verificarArquivo} from './fixtures/arquivo-aluno.js';
it('PostgreSQL preserva histórico, revoga acesso e restaura sem reativar',{timeout:90000},async t=>{
  const db=await PGlite.create();
  let limpar=()=>db.close();
  t.after(()=>limpar());
  await db.exec('CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE TABLE "_prisma_migrations" (id TEXT PRIMARY KEY);');
  const base=new URL('../../../prisma/migrations/',import.meta.url);
  for(const nome of readdirSync(base).filter(item=>/^\d/.test(item)).sort()) {
    await db.exec(readFileSync(new URL(`${nome}/migration.sql`,base),'utf8'));
  }
  const servidor=new PGLiteSocketServer({db,host:'127.0.0.1',port:0,maxConnections:1});
  await servidor.start();
  const repo=new PrismaRepository(`postgresql://postgres@${servidor.getServerConn()}/postgres`);
  limpar=async()=>{await repo.close();await servidor.stop();await db.close();};
  const criadoEm=new Date().toISOString(), dataMatricula=today();
  await repo.insert('Usuario',{id:ADMIN_INICIAL_ID,nome:'Professor fictício',email:'professor@teste.invalid',perfil:'admin',alunoId:null,senhaHash:null,conviteHash:null,conviteExpiraEm:null,criadoEm});
  await verificarArquivo(repo,ADMIN_INICIAL_ID);
});
