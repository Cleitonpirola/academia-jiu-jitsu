import {it} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {PGLiteSocketServer} from '@electric-sql/pglite-socket';
import {migrateSqlite,sqliteMigrations} from './database/sqlite/migrate.js';
import {PrismaRepository,SqliteRepository} from './repository.js';
import {createApp,request} from './test-auth-helper.js';

it('migração de professores preserva tabelas, contas, sessões e chaves estrangeiras do SQLite',()=>{
  const db=new DatabaseSync(':memory:');try{
    db.exec('PRAGMA foreign_keys=ON');migrateSqlite(db,undefined,sqliteMigrations.slice(0,28));
    const usuario=randomUUID();
    db.prepare('INSERT INTO Usuario(id,nome,email,perfil,senhaHash,criadoEm) VALUES(?,?,?,?,?,?)').run(usuario,'Admin preservado','preservado@teste.invalid','admin','hash-preservado','2026-01-01');
    db.prepare('INSERT INTO Sessao VALUES(?,?,?,?,?,?)').run(randomUUID(),usuario,'token','hash','2099-01-01','2026-01-01');
    const tabelas=db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name<>'_tatame_migrations' ORDER BY name").all().map(r=>String(r.name));
    const colunas=tabelas.map(t=>db.prepare(`PRAGMA table_info("${t}")`).all().map(r=>`"${r.name}"`).join(','));
    const snapshot=()=>tabelas.map((t,i)=>db.prepare(`SELECT ${colunas[i]} FROM "${t}" ORDER BY 1`).all());
    const antes=snapshot();assert.deepEqual(migrateSqlite(db,undefined,sqliteMigrations.slice(0,30)).applied,[29,30]);assert.deepEqual(snapshot(),antes);
    assert.equal(db.prepare('SELECT desativadoEm FROM Usuario WHERE id=?').get(usuario)!.desativadoEm,null);
    assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);assert.equal(db.prepare('PRAGMA foreign_keys').get()!.foreign_keys,1);
    db.prepare('INSERT INTO Usuario(id,nome,email,perfil,criadoEm) VALUES(?,?,?,?,?)').run(randomUUID(),'Professor','professor@teste.invalid','professor','2026-01-01');
    assert.throws(()=>db.prepare('INSERT INTO Sessao VALUES(?,?,?,?,?,?)').run(randomUUID(),randomUUID(),'invalido','hash','2099-01-01','2026-01-01'),/FOREIGN KEY/);
    assert.deepEqual(migrateSqlite(db,undefined,sqliteMigrations.slice(0,30)).applied,[]);
  }finally{db.close();}
});

it('PostgreSQL preserva a conta e a sessão existentes e persiste o estado do professor pelo Prisma',{timeout:90000},async t=>{
  const db=await PGlite.create();let fechar=()=>db.close();t.after(()=>fechar());
  await db.exec('CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE TABLE "_prisma_migrations" (id TEXT PRIMARY KEY);');
  const base=new URL('../../../prisma/migrations/',import.meta.url),nova='20261221090000_professores';
  for(const n of readdirSync(base).filter(n=>/^\d/.test(n)&&n<nova).sort())await db.exec(readFileSync(new URL(n+'/migration.sql',base),'utf8'));
  const id=randomUUID();
  await db.query('INSERT INTO "Usuario"(id,nome,email,perfil,"senhaHash","criadoEm") VALUES($1,$2,$3,$4,$5,$6)',[id,'Admin preservado','admin@teste.invalid','admin','hash-preservado','2026-01-01']);
  await db.query('INSERT INTO "Sessao"(id,"usuarioId","tokenHash","credencialHash","expiraEm","criadoEm") VALUES($1,$2,$3,$4,$5,$6)',[randomUUID(),id,'token','hash','2099-01-01','2026-01-01']);
  const antes=(await db.query('SELECT * FROM "Usuario"')).rows,sessoes=(await db.query('SELECT * FROM "Sessao"')).rows;
  await db.exec(readFileSync(new URL(nova+'/migration.sql',base),'utf8'));
  assert.deepEqual((await db.query<Record<string,unknown>>('SELECT * FROM "Usuario"')).rows.map(({desativadoEm,...u})=>u),antes);
  assert.deepEqual((await db.query('SELECT * FROM "Sessao"')).rows,sessoes);
  assert.equal((await db.query<{rls:boolean}>(`SELECT relrowsecurity AS rls FROM pg_class WHERE relname='Usuario'`)).rows[0].rls,true);
  // Compatibilidade do cliente Prisma atual; a migração específica mantém sua prova acima.
  await db.exec(readFileSync(new URL('20270101090000_permissoes_instrutor/migration.sql',base),'utf8'));
  const server=new PGLiteSocketServer({db,host:'127.0.0.1',port:0,maxConnections:1});await server.start();
  const repo=new PrismaRepository(`postgresql://postgres@${server.getServerConn()}/postgres`);fechar=async()=>{await repo.close();await server.stop();await db.close();};
  const p=await repo.insert('Usuario',{id:randomUUID(),nome:'Professor',email:'professor@teste.invalid',perfil:'professor',alunoId:null,senhaHash:null,conviteHash:null,conviteExpiraEm:null,criadoEm:'2026-01-01',desativadoEm:null});
  assert.equal(p.perfil,'professor');await repo.update('Usuario',p.id,{desativadoEm:'2026-12-21'});
  assert.equal((await repo.get('Usuario',p.id))!.desativadoEm,'2026-12-21');
  await assert.rejects(db.query('UPDATE "Usuario" SET perfil=$1 WHERE id=$2',['perfil-invalido',p.id]));
  const local=new SqliteRepository(':memory:');
  try{
    const aluno=(await request(createApp(local)).post('/api/alunos').send({nome:'Aluno existente',email:'aluno@teste.invalid',telefone:'11900000000',dataNascimento:'2000-01-01',dataMatricula:'2020-01-01',situacao:'ativo'}).expect(201)).body;
    await repo.insert('Aluno',(await local.get('Aluno',aluno.id))!);
    const u=await repo.insert('Usuario',{id:randomUUID(),nome:aluno.nome,email:aluno.email,perfil:'aluno',alunoId:aluno.id,senhaHash:'senha-preservada',conviteHash:null,conviteExpiraEm:null,criadoEm:'2026-01-01',desativadoEm:null});
    const contas=await repo.list('Usuario'),sessoesAntes=await repo.list('Sessao');
    await db.exec(readFileSync(new URL('20261221120000_professor_aluno/migration.sql',base),'utf8'));
    assert.deepEqual(await repo.list('Usuario'),contas);assert.deepEqual(await repo.list('Sessao'),sessoesAntes);
    await repo.update('Usuario',u.id,{perfil:'professor'});
    assert.deepEqual(await repo.get('Usuario',u.id),{...u,perfil:'professor'});
    await assert.rejects(db.query('UPDATE "Usuario" SET perfil=$1 WHERE id=$2',['admin',u.id]));
    await repo.update('Usuario',u.id,{perfil:'aluno'});
    assert.deepEqual(await repo.get('Usuario',u.id),u);
    assert.equal((await repo.get('Usuario',p.id))!.desativadoEm,'2026-12-21');
  }finally{await local.close();}
});
