import assert from 'node:assert/strict';
import {test} from 'node:test';
import {randomUUID} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {PGLiteSocketServer} from '@electric-sql/pglite-socket';
import {SqliteRepository,PrismaRepository,type Repository} from './repository.js';
import {createApp,request} from './test-auth-helper.js';
import {tokenHash} from './modules/auth/password.js';
import {DatabaseSync} from 'node:sqlite';
import {migrateSqlite,sqliteMigrations} from './database/sqlite/migrate.js';
import {processarAniversarios,configurarAniversarios,contatosAniversario,aniversarioPadrao,mensagemAniversarioPadrao,lerAniversarios} from './modules/whatsapp/aniversarios.js';
import {nomeModeloAniversario,consultarModeloAniversario,submeterModeloAniversario} from './modules/whatsapp/modelos.js';
const cfg={versao:'v27.0',token:'ficticio_nao_e_credencial',contaId:'123456789',telefoneId:'987654321'};
const agora=new Date('2026-12-26T12:00:00Z'),numero='5511988880000';
async function aluno(repo:Repository,patch={}){return repo.insert('Aluno',{id:randomUUID(),nome:'Ana Fictícia',email:randomUUID()+'@teste.invalid',telefone:'11988880000',dataNascimento:'1990-12-26',dataMatricula:'2020-01-01',faixa:'Adulto Faixa Branca',situacao:'ativo',criadoEm:agora.toISOString(),...patch});}
async function configurar(repo:Repository,id:string){await repo.saveAniversarios({id:'principal',dados:JSON.stringify({...aniversarioPadrao,ativo:true,autorizacoes:{[id]:numero}}),atualizadoEm:agora.toISOString(),atualizadoPorId:randomUUID()});}
function meta(texto=mensagemAniversarioPadrao){
  let status='APPROVED',categoria='MARKETING',corpo=texto.replace('{nome}','{{1}}'),envios=0,posts=0;
  const payloads:unknown[]=[];
  const request:typeof fetch=async(input,init)=>{
    if(String(input).endsWith('/messages')){envios++;payloads.push(JSON.parse(String(init?.body)));return Response.json({messages:[{id:'wamid.ficticio'}]});}
    if(init?.method==='POST'){posts++;const body=JSON.parse(String(init.body));assert.equal(body.category,'MARKETING');assert.equal(body.components[0].text,corpo);status='PENDING';return Response.json({id:'123456'});}
    return Response.json({data:status==='RASCUNHO'?[]:[{name:nomeModeloAniversario(texto),language:'pt_BR',status,category:categoria,components:[{type:'BODY',text:corpo}]}]});
  };
  return {request,payloads,get envios(){return envios;},get posts(){return posts;},setStatus(v:string){status=v;},setCategoria(v:string){categoria=v;},setCorpo(v:string){corpo=v;}};
}
async function fluxo(repo:Repository){
  const a=await aluno(repo);await configurar(repo,a.id);const mock=meta();
  // Concurrent workers and subsequent checks reserve only one annual birthday.
  await Promise.all([processarAniversarios(repo,cfg,agora,mock.request),processarAniversarios(repo,cfg,agora,mock.request)]);
  await processarAniversarios(repo,cfg,agora,mock.request);
  assert.equal(mock.envios,1);assert.equal((await repo.list('DisparoAniversario'))[0].situacao,'aceito');
  const payload=mock.payloads[0] as {to:string;template:{components:{parameters:{text:string}[]}[]}};
  assert.equal(payload.to,numero);assert.equal(payload.template.components[0].parameters[0].text,'Ana');
  const proximoAno=new Date('2027-12-26T12:00:00Z');await processarAniversarios(repo,cfg,proximoAno,mock.request);assert.equal(mock.envios,2);
}
test('aniversário: reserva única SQLite concorrente, nome individual e próximo ano',async t=>{const repo=new SqliteRepository(':memory:');t.after(()=>repo.close());await fluxo(repo);});
test('aniversário: data, horário Brasília, inativo, autorização, telefone e pausa impedem envio',async t=>{
  const repo=new SqliteRepository(':memory:');t.after(()=>repo.close());const a=await aluno(repo);const mock=meta();
  await processarAniversarios(repo,cfg,agora,mock.request);assert.equal(mock.envios,0);
  await configurar(repo,a.id);
  for(const data of ['2026-12-25T12:00:00Z','2026-12-26T11:59:00Z','2026-12-26T12:05:00Z'])await processarAniversarios(repo,cfg,new Date(data),mock.request);
  await repo.update('Aluno',a.id,{situacao:'inativo'});await processarAniversarios(repo,cfg,agora,mock.request);
  await repo.update('Aluno',a.id,{situacao:'ativo',telefone:'11977770000'});await processarAniversarios(repo,cfg,agora,mock.request);
  assert.equal(mock.envios,0);assert.equal((await repo.list('DisparoAniversario')).length,0);
  assert.equal(configurarAniversarios({}),null);assert.equal(configurarAniversarios({WHATSAPP_ANIVERSARIOS:'false'}),null);
  assert.throws(()=>configurarAniversarios({WHATSAPP_ANIVERSARIOS:'true'}));
});
test('aniversário: modelo exato, idioma e Marketing aprovados; submeter não envia ao aluno',async()=>{
  const mock=meta();mock.setStatus('RASCUNHO');
  await submeterModeloAniversario(cfg,mensagemAniversarioPadrao,mock.request);await submeterModeloAniversario(cfg,mensagemAniversarioPadrao,mock.request);
  assert.equal(mock.posts,1);assert.equal(mock.envios,0);
  assert.equal((await consultarModeloAniversario(cfg,mensagemAniversarioPadrao,mock.request)).aprovado,false);
  mock.setStatus('APPROVED');mock.setCategoria('UTILITY');assert.equal((await consultarModeloAniversario(cfg,mensagemAniversarioPadrao,mock.request)).aprovado,false);
  mock.setCategoria('MARKETING');mock.setCorpo('Outro texto');assert.equal((await consultarModeloAniversario(cfg,mensagemAniversarioPadrao,mock.request)).aprovado,false);
  assert.notEqual(nomeModeloAniversario(mensagemAniversarioPadrao),nomeModeloAniversario(mensagemAniversarioPadrao+' Oss!'));
});
test('aniversário: menores usam responsável vinculado, autorização revogada antes da chamada cancela',async t=>{
  const repo=new SqliteRepository(':memory:');t.after(()=>repo.close());const a=await aluno(repo,{dataNascimento:'2015-12-26'});
  assert.deepEqual(await contatosAniversario(repo,a.id,'2026-12-26'),[]);
  const id=randomUUID();await repo.insert('Usuario',{id,nome:'Responsável',email:randomUUID()+'@teste.invalid',perfil:'responsavel',alunoId:null,senhaHash:null,conviteHash:null,conviteExpiraEm:null,criadoEm:agora.toISOString()});
  await repo.insert('ResponsavelAluno',{id:randomUUID(),alunoId:a.id,usuarioId:id,telefone:'11988880000',parentesco:'Mãe',tipoVinculo:'responsavel',criadoEm:agora.toISOString(),atualizadoEm:agora.toISOString()});
  assert.deepEqual(await contatosAniversario(repo,a.id,'2026-12-26'),[numero]);await configurar(repo,a.id);
  const reserva=repo.reservarAniversario.bind(repo);repo.reservarAniversario=async r=>{const ok=await reserva(r);await repo.saveAniversarios({id:'principal',dados:JSON.stringify(aniversarioPadrao),atualizadoEm:agora.toISOString(),atualizadoPorId:id});return ok;};
  const mock=meta();await processarAniversarios(repo,cfg,agora,mock.request);assert.equal(mock.envios,0);
  assert.equal((await repo.list('DisparoAniversario'))[0].motivo,'autorizacao_ou_configuracao_alterada');
});
test('aniversário: resposta ambígua fica registrada e não é reenviada',async t=>{
  const repo=new SqliteRepository(':memory:');t.after(()=>repo.close());const a=await aluno(repo);await configurar(repo,a.id);const mock=meta();let envios=0;
  const fetchFalha:typeof fetch=async(i,o)=>{if(String(i).endsWith('/messages')){envios++;throw Error('rede');}return mock.request(i,o);};
  await processarAniversarios(repo,cfg,agora,fetchFalha);await processarAniversarios(repo,cfg,agora,fetchFalha);
  assert.equal(envios,1);assert.equal((await repo.list('DisparoAniversario'))[0].situacao,'indeterminado');
});
test('aniversário: API administrativa exige autorização, valida telefone e permite revogar',async t=>{
  const repo=new SqliteRepository(':memory:');t.after(()=>repo.close());const api=request(createApp(repo));const a=await aluno(repo);
  const rota='/api/configuracoes/whatsapp/aniversarios';
  assert.equal((await api.get(rota).expect(200)).body.servidorHabilitado,false);
  const dados={...aniversarioPadrao,autorizacoes:{[a.id]:numero}};
  await api.put(rota).send(dados).expect(400);
  await api.put(rota).send({...dados,consentimentoConfirmado:true}).expect(200);
  assert.deepEqual((await lerAniversarios(repo)).autorizacoes,dados.autorizacoes);
  await api.put(rota).send({...dados,autorizacoes:{[a.id]:'5511999990000'},consentimentoConfirmado:true}).expect(400);
  await api.put(rota).send(aniversarioPadrao).expect(200);
  assert.deepEqual((await lerAniversarios(repo)).autorizacoes,{});
  const id=randomUUID(),token='b'.repeat(43);
  await repo.insert('Usuario',{id,nome:a.nome,email:a.email,perfil:'professor',alunoId:a.id,senhaHash:'fixture',conviteHash:null,conviteExpiraEm:null,criadoEm:agora.toISOString()});
  await repo.insert('Sessao',{id:randomUUID(),usuarioId:id,tokenHash:tokenHash(token),credencialHash:tokenHash('fixture'),expiraEm:'2099-01-01',criadoEm:agora.toISOString()});
  for(const path of ['', '/candidatos','/modelo','/historico'])await api.get(rota+path).set('Cookie','tatame_sessao='+token).expect(403);
  await api.put(rota).set('Cookie','tatame_sessao='+token).send(dados).expect(403);
  await api.post(rota+'/modelo').set('Cookie','tatame_sessao='+token).send({}).expect(403);
});
test('aniversário: PostgreSQL migração privada, dados anteriores preservados e reserva única',{timeout:90000},async t=>{
  const db=await PGlite.create();let limpar=()=>db.close();t.after(()=>limpar());
  await db.exec('CREATE ROLE anon;CREATE ROLE authenticated;CREATE ROLE service_role;CREATE TABLE "_prisma_migrations" (id TEXT PRIMARY KEY);');
  const base=new URL('../../../prisma/migrations/',import.meta.url);
  const migracoes=readdirSync(base).filter(n=>/^\d/.test(n)).sort();
  for(const dir of migracoes.slice(0,-1))await db.exec(readFileSync(new URL(dir+'/migration.sql',base),'utf8'));
  await db.exec(`INSERT INTO "ConfiguracaoTecnicas" VALUES ('principal',false,100,'Preservar','2026-12-26')`);
  const antes=(await db.query('SELECT * FROM "ConfiguracaoTecnicas"')).rows;
  await db.exec(readFileSync(new URL(migracoes.at(-1)+'/migration.sql',base),'utf8'));
  assert.deepEqual((await db.query('SELECT * FROM "ConfiguracaoTecnicas"')).rows,antes);
  for(const tabela of ['ConfiguracaoAniversario','DisparoAniversario']){
    const {rows}=await db.query<{acesso:boolean;rls:boolean}>(`SELECT has_table_privilege('anon','"${tabela}"','SELECT') acesso,relrowsecurity rls FROM pg_class WHERE oid='"${tabela}"'::regclass`);assert.equal(rows[0].acesso,false);assert.equal(rows[0].rls,true);
  }
  const server=new PGLiteSocketServer({db,host:'127.0.0.1',port:0,maxConnections:4});await server.start();
  const repo=new PrismaRepository('postgresql://postgres@'+server.getServerConn()+'/postgres');limpar=async()=>{await repo.close();await server.stop();await db.close();};
  await fluxo(repo);
});
test('aniversário: migração SQLite preserva registros e só aplica uma vez',()=>{
  const db=new DatabaseSync(':memory:');try{
    migrateSqlite(db,undefined,sqliteMigrations.slice(0,31));
    db.exec(`INSERT INTO ConfiguracaoTecnicas VALUES ('principal',0,100,'Preservar','2026-12-26')`);
    const antes=db.prepare('SELECT * FROM ConfiguracaoTecnicas').all();
    assert.deepEqual(migrateSqlite(db).applied,sqliteMigrations.filter(m=>m.version>31).map(m=>m.version));assert.deepEqual(db.prepare('SELECT * FROM ConfiguracaoTecnicas').all(),antes);
    assert.deepEqual(migrateSqlite(db).applied,[]);
  }finally{db.close();}
});
