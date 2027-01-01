import assert from 'node:assert/strict';
import {test} from 'node:test';
import {randomUUID} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import express from 'express';
import request from 'supertest';
import {PGlite} from '@electric-sql/pglite';
import {PGLiteSocketServer} from '@electric-sql/pglite-socket';
import {SqliteRepository,PrismaRepository,type Repository} from './repository.js';
import {createApp} from './app.js';
import {tokenHash} from './modules/auth/password.js';
import {today} from './domain.js';
import {aniversariantesEquipeRouter} from './modules/equipe/aniversariantes.js';
import {sqliteMigrations,migrateSqlite} from './database/sqlite/migrate.js';
async function usuario(repo:Repository,perfil:'admin'|'professor'|'aluno'|'responsavel'){
 const id=randomUUID(),token=randomUUID().replaceAll('-','')+'a'.repeat(11),senha='fixture';
 let alunoId:string|null=null;
 if(perfil==='aluno'){alunoId=randomUUID();await repo.insert('Aluno',{id:alunoId,nome:'Conta fictícia',email:alunoId+'@teste.invalid',telefone:'',dataNascimento:'1990-06-15',situacao:'ativo',faixa:'Branca',dataMatricula:'2020-01-01',criadoEm:'2026-01-01'});}
 const row=await repo.insert('Usuario',{id,nome:'Conta fictícia',email:id+'@teste.invalid',perfil,alunoId,senhaHash:senha,conviteHash:null,conviteExpiraEm:null,criadoEm:'2026-01-01'});
 await repo.insert('Sessao',{id:randomUUID(),usuarioId:id,tokenHash:tokenHash(token),credencialHash:tokenHash(senha),expiraEm:'2099-01-01',criadoEm:'2026-01-01'});
 return {row,cookie:'tatame_sessao='+token};
}
async function cenarios(repo:Repository){
 let dia='2026-12-31';
 const pessoa=await usuario(repo,'aluno'),outra=await usuario(repo,'aluno');
 // Relógio controlado só nesta instância do router, sem substituir o relógio do servidor.
 const app=express();app.use(express.json());let atual=pessoa.row;app.use((_req,res,next)=>{res.locals.usuario=atual;next();});
 // usuarioAtual usa res.locals.usuario; os cenários da aplicação completa abaixo conferem a sessão real.
 app.use('/equipe',aniversariantesEquipeRouter(repo,()=>dia));app.use((e:any,_req:any,res:any,_next:any)=>res.status(e.status??500).json({message:e.message}));
 const hoje=await repo.insert('Aluno',{id:randomUUID(),nome:'Ana',email:randomUUID()+'@teste.invalid',telefone:'11999999999',dataNascimento:'1990-12-31',situacao:'ativo',faixa:'Branca',dataMatricula:'2020-01-01',criadoEm:dia});
 await repo.insert('Aluno',{...hoje,id:randomUUID(),email:randomUUID()+'@teste.invalid',nome:'Bia',dataNascimento:'1990-01-01'});
 const api=request(app);
 let r=(await api.get('/equipe/aniversariantes').expect(200)).body;assert.deepEqual(r.aniversariantes,[{id:hoje.id,nome:'Ana',dataAniversario:dia}]);assert.equal(r.ciente,false);
 await Promise.all([api.put('/equipe/aniversariantes/ciencia').send({dia}).expect(200),api.put('/equipe/aniversariantes/ciencia').send({dia}).expect(200)]);
 assert.equal((await repo.list('CienciaAniversariantes')).length,1);assert.equal((await api.get('/equipe/aniversariantes').expect(200)).body.ciente,true);
 atual=outra.row;assert.equal((await api.get('/equipe/aniversariantes').expect(200)).body.ciente,false);
 atual=pessoa.row;dia='2027-01-01';r=(await api.get('/equipe/aniversariantes').expect(200)).body;assert.equal(r.ciente,false);assert.equal(r.aniversariantes[0].nome,'Bia');
 await api.put('/equipe/aniversariantes/ciencia').send({dia:'2026-12-31'}).expect(409);
 await api.get('/equipe/aniversariantes?periodo=semana').expect(403);
 atual={...pessoa.row,perfil:'professor'};const semana=(await api.get('/equipe/aniversariantes?periodo=semana').expect(200)).body;assert.equal(semana.inicio,'2026-12-27');assert.equal(semana.fim,'2027-01-02');assert.equal(semana.aniversariantes.length,2);
 assert.ok(!JSON.stringify(semana).includes(hoje.email));assert.ok(!JSON.stringify(semana).includes(hoje.telefone));assert.ok(!JSON.stringify(semana).includes(hoje.dataNascimento));
}
test('SQLite: lista mínima, ciência durável por conta/dia, concorrência e mudança do dia',async t=>{const repo=new SqliteRepository(':memory:');t.after(()=>repo.close());await cenarios(repo);});
test('rota real exige login; aluno não acessa semana nem confirma em nome de outra conta',async t=>{
 const repo=new SqliteRepository(':memory:');t.after(()=>repo.close());const api=request(createApp(repo));const aluno=await usuario(repo,'aluno');
 await api.get('/api/equipe/aniversariantes').expect(401);
 await api.get('/api/equipe/aniversariantes').set('Cookie',aluno.cookie).expect(200).expect('Cache-Control','private, no-store');
 await api.get('/api/equipe/aniversariantes?periodo=semana').set('Cookie',aluno.cookie).expect(403);
 await api.put('/api/equipe/aniversariantes/ciencia').set('Cookie',aluno.cookie).set('X-Tatame-Request','1').send({dia:today(),usuarioId:randomUUID()}).expect(400);
 await api.put('/api/equipe/aniversariantes/ciencia').set('Cookie',aluno.cookie).set('X-Tatame-Request','1').send({dia:today()}).expect(200);
 assert.equal((await repo.list('CienciaAniversariantes'))[0].usuarioId,aluno.row.id);
 for(const perfil of ['professor','admin'] as const){const u=await usuario(repo,perfil);await api.get('/api/equipe/aniversariantes?periodo=semana').set('Cookie',u.cookie).expect(200);}
});
test('PostgreSQL: migração privada, ciência persistente e idempotente',{timeout:90000},async t=>{
 const db=await PGlite.create();let limpar=()=>db.close();t.after(()=>limpar());await db.exec('CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE TABLE "_prisma_migrations" (id TEXT PRIMARY KEY);');
 const base=new URL('../../../prisma/migrations/',import.meta.url);for(const dir of readdirSync(base).filter(n=>/^\d/.test(n)).sort())await db.exec(readFileSync(new URL(dir+'/migration.sql',base),'utf8'));
 const {rows:[r]}=await db.query<{rls:boolean;publico:boolean}>(`SELECT relrowsecurity rls,has_table_privilege('anon','public."CienciaAniversariantes"','SELECT') publico FROM pg_class WHERE oid='public."CienciaAniversariantes"'::regclass`);assert.equal(r.rls,true);assert.equal(r.publico,false);
 const server=new PGLiteSocketServer({db,host:'127.0.0.1',port:0,maxConnections:4});await server.start();const repo=new PrismaRepository('postgresql://postgres@'+server.getServerConn()+'/postgres');limpar=async()=>{await repo.close();await server.stop();await db.close();};await cenarios(repo);
});
test('migração SQLite 34 preserva dados e não duplica a confirmação',()=>{const db=new DatabaseSync(':memory:');try{migrateSqlite(db,undefined,sqliteMigrations.slice(0,33));const antes=db.prepare('SELECT * FROM ConfiguracaoAniversario').all();assert.deepEqual(migrateSqlite(db,undefined,sqliteMigrations.slice(0,34)).applied,[34]);assert.deepEqual(db.prepare('SELECT * FROM ConfiguracaoAniversario').all(),antes);assert.deepEqual(migrateSqlite(db,undefined,sqliteMigrations.slice(0,34)).applied,[]);assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);}finally{db.close();}});
