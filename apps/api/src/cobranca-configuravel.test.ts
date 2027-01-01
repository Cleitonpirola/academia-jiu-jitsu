import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {test} from 'node:test';
import {PGlite} from '@electric-sql/pglite';
import {PGLiteSocketServer} from '@electric-sql/pglite-socket';
import {DatabaseSync} from 'node:sqlite';
import {PrismaRepository,SqliteRepository,type Repository} from './repository.js';
import {createApp,request} from './test-auth-helper.js';
import {bloqueioFinanceiro} from './modules/auth/financial-access.js';
import {cobrancaPadrao,janelasLembrete} from './modules/whatsapp/cobranca.js';
import {nomeModeloCobranca,consultarModeloCobranca,submeterModeloCobranca} from './modules/whatsapp/modelos.js';
import {processarLembretes,transporteMeta,type TransporteLembrete} from './modules/whatsapp/mensalidades.js';
import {migrateSqlite,sqliteMigrations} from './database/sqlite/migrate.js';
import {today} from './domain.js';
import {tokenHash} from './modules/auth/password.js';
const data='2026-12-24',iso=data+'T12:00:00Z',telefone='5511988880000';
const anterior=(dias:number)=>new Date(Date.parse(today()+'T00:00:00Z')-dias*86400000).toISOString().slice(0,10);
async function preparar(repo:Repository) {
 const aluno=await repo.insert('Aluno',{id:randomUUID(),nome:'Aluno fictício',email:randomUUID()+'@teste.invalid',telefone:'11988880000',dataNascimento:'1990-01-01',faixa:'Adulto Faixa Branca',dataMatricula:'2020-01-01',situacao:'ativo',criadoEm:iso});
 const mensalidade=await repo.insert('Mensalidade',{id:randomUUID(),alunoId:aluno.id,competencia:'2026-12',valorCentavos:10000,dataVencimento:data,dataPagamento:null,criadoEm:iso});
 return {aluno,mensalidade};
}
function simulacao(alunoId:string) {
 const enviados:string[]=[];
 const transporte:TransporteLembrete={nome:'waha',async resolver(numero){return {destino:numero};},async enviar(_destino,texto){enviados.push(texto);return {situacao:'aceito',motivo:null};}};
 return {enviados,config:{transporte,autorizacoes:{[alunoId]:telefone},origemApp:'https://tatame.test'}};
}
test('configura prazo, horários e mensagens; valida limites, marcadores e preserva textos como texto',async t=>{
 const repo=new SqliteRepository(':memory:');t.after(()=>repo.close());const api=request(createApp(repo));
 assert.deepEqual((await api.get('/api/configuracoes/cobranca').expect(200)).body,cobrancaPadrao);
 const dados={...cobrancaPadrao,diasBloqueio:3,horarios:['18:00','09:00'],mensagemBloqueio:'Regularize sua mensalidade com a academia.'};
 assert.deepEqual((await api.put('/api/configuracoes/cobranca').send(dados).expect(200)).body,{...dados,horarios:['09:00','18:00']});
 for(const patch of [{diasPreVencimento:-1},{diasPreVencimento:366},{diasPreVencimento:1.5},{mensagemPreVencimento:'Texto sem link válido.'},{diasBloqueio:0},{diasBloqueio:366},{diasBloqueio:1.5},{horarios:['25:00']},{horarios:['09:00','09:00']},{horarios:Array(25).fill('09:00')},{mensagemVencimento:'Sem marcador de endereço.'},{mensagemPendencia:'Olá! {link} {valor}'}])await api.put('/api/configuracoes/cobranca').send({...dados,...patch}).expect(400);
 await api.put('/api/configuracoes/cobranca').send({...dados,horarios:[]}).expect(200);
 assert.equal((await repo.list('ConfiguracaoCobranca')).length,1);
});
test('conta dias corridos, inclusive mudança de mês/ano, e não altera a mensalidade',()=>{
 const m={id:'m',alunoId:'a',competencia:'2026-12',valorCentavos:100,dataVencimento:'2026-12-31',dataPagamento:null,criadoEm:iso};
 assert.equal(bloqueioFinanceiro([m],'a','2027-01-02',3),null);
 assert.equal(bloqueioFinanceiro([m],'a','2027-01-03',3)?.bloqueado,true);
 assert.equal(bloqueioFinanceiro([{...m,dataPagamento:'2027-01-03'}],'a','2027-01-03',3),null);
 assert.equal(m.dataPagamento,null);
});
test('usa horário de Brasília, processa horários próximos e não acumula após indisponibilidade',()=>{
 assert.deepEqual(janelasLembrete(['09:00','09:02','18:00'],new Date('2026-12-24T12:03:00Z')),[{data,horario:'09:00'},{data,horario:'09:02'}]);
 assert.deepEqual(janelasLembrete(['09:00'],new Date('2026-12-24T12:05:00Z')),[]);
 assert.deepEqual(janelasLembrete([],new Date('2026-12-24T12:00:00Z')),[]);
 assert.deepEqual(janelasLembrete(['23:59'],new Date('2026-12-25T02:59:00Z')),[{data,horario:'23:59'}]);
});
async function cenarios(repo:Repository) {
 const {aluno,mensalidade}=await preparar(repo),{config,enviados}=simulacao(aluno.id);
 await Promise.all([processarLembretes(repo,config,data,'09:00'),processarLembretes(repo,config,data,'09:00')]);
 await processarLembretes(repo,config,data,'18:00');assert.equal(enviados.length,2);
 await repo.insert('Mensalidade',{...mensalidade,id:randomUUID(),competencia:'2026-11',dataVencimento:'2026-11-24'});
 await processarLembretes(repo,config,'2026-12-25','09:00');assert.equal(enviados.length,3);
 assert.match(enviados[2],/pendente/);assert.equal((await repo.list('DisparoMensalidade')).length,3);
 const cobrancas=await repo.list('Mensalidade');
 const consulta=config.transporte.resolver;
 config.transporte.resolver=async numero=>{for(const m of cobrancas)await repo.update('Mensalidade',m.id,{dataPagamento:'2026-12-25'});return consulta(numero);};
 await processarLembretes(repo,config,'2026-12-25','18:00');assert.equal(enviados.length,3);
 assert.equal((await repo.list('DisparoMensalidade')).length,3);
 // The same occurrence stays reserved after an ambiguous provider response, including after restart.
 for(const m of cobrancas)await repo.update('Mensalidade',m.id,{dataPagamento:null});
 config.transporte.resolver=consulta;config.transporte.enviar=async()=>{enviados.push('incerto');return {situacao:'indeterminado',motivo:'envio_sem_resposta'};};
 await processarLembretes(repo,config,'2026-12-26','09:00');await processarLembretes(repo,config,'2026-12-26','09:00');
 assert.equal(enviados.length,4);
 // Backend check-in policy reads the latest grace period rather than trusting the client.
 const usuario=await repo.insert('Usuario',{id:randomUUID(),nome:'Admin fictício',email:randomUUID()+'@teste.invalid',perfil:'admin',alunoId:null,senhaHash:null,conviteHash:null,conviteExpiraEm:null,criadoEm:iso});
 await repo.saveCobranca({id:'principal',...cobrancaPadrao,horarios:'[]',diasBloqueio:3,atualizadoEm:iso,atualizadoPorId:usuario.id});
 for(const m of cobrancas)await repo.remove('Mensalidade',m.id);
 await repo.insert('Mensalidade',{...mensalidade,dataVencimento:anterior(2)});
 const aula={id:randomUUID(),titulo:'Aula fictícia',dataAula:today(),horaInicio:'23:00',horaFim:'23:59',professor:'Professor',origem:'grade' as const,origemHorarioId:randomUUID(),turmaId:null,turmaNome:null,situacao:'agendada' as const,motivoCancelamento:null,canceladaEm:null,criadoEm:iso};
 await repo.createAula(aula,[]);await repo.saveCheckin(aula.id,aluno.id,iso);
 await repo.update('ConfiguracaoCobranca','principal',{diasBloqueio:2});
 await assert.rejects(repo.saveCheckin(aula.id,aluno.id,iso),/mensalidade pendente/);
 await repo.update('Mensalidade',mensalidade.id,{dataPagamento:today()});await repo.saveCheckin(aula.id,aluno.id,iso);
}
async function antecipacao(repo:Repository) {
 const {aluno,mensalidade}=await preparar(repo),{config,enviados}=simulacao(aluno.id);
 await repo.update('Mensalidade',mensalidade.id,{dataVencimento:'2027-01-02'});
 const dia='2026-12-30';
 await processarLembretes(repo,config,dia,'09:00');assert.equal(enviados.length,0,'aviso antecipado desligado por padrão');
 const usuario=await repo.insert('Usuario',{id:randomUUID(),nome:'Admin teste',email:randomUUID()+'@teste.invalid',perfil:'admin',alunoId:null,senhaHash:null,conviteHash:null,conviteExpiraEm:null,criadoEm:iso});
 await repo.saveCobranca({id:'principal',...cobrancaPadrao,horarios:'["09:00"]',diasPreVencimento:3,mensagemPreVencimento:'Aviso antecipado personalizado: {link}',atualizadoEm:iso,atualizadoPorId:usuario.id});
 await processarLembretes(repo,config,'2026-12-29','09:00');assert.equal(enviados.length,0,'não antecipa em dia diferente');
 await Promise.all([processarLembretes(repo,config,dia,'09:00'),processarLembretes(repo,config,dia,'09:00')]);
 assert.deepEqual(enviados,['Aviso antecipado personalizado: https://tatame.test']);
 await repo.update('Mensalidade',mensalidade.id,{dataPagamento:dia});
 await processarLembretes(repo,config,dia,'18:00');assert.equal(enviados.length,1,'baixa antecipada interrompe lembrete');
 await repo.update('Mensalidade',mensalidade.id,{dataPagamento:null});
 const transporte:TransporteLembrete={nome:'waha',async resolver(numero){await repo.update('Mensalidade',mensalidade.id,{dataPagamento:dia});return {destino:numero};},async enviar(){throw new Error('não pode enviar após baixa durante resolução');}};
 await processarLembretes(repo,{...config,transporte},dia,'20:00');assert.equal(enviados.length,1);
 await repo.update('Mensalidade',mensalidade.id,{dataPagamento:null});
 await processarLembretes(repo,config,'2027-01-02','09:00');assert.match(enviados[1],/vence hoje/);
 await processarLembretes(repo,config,'2027-01-03','09:00');assert.match(enviados[2],/pendente/);
}

test('SQLite: pré-vencimento personalizável, virada do ano, duplicação e baixa antes do envio',async t=>{
 const repo=new SqliteRepository(':memory:');t.after(()=>repo.close());await antecipacao(repo);
});

test('SQLite: repetição, concorrência, agrupamento, baixa antes de envio e prazo real no check-in',async t=>{
 const repo=new SqliteRepository(':memory:');t.after(()=>repo.close());await cenarios(repo);
});
test('PostgreSQL: migração, RLS, reservas únicas, baixa e prazo real no check-in',{timeout:90000},async t=>{
 const db=await PGlite.create();let limpar=()=>db.close();t.after(()=>limpar());
 await db.exec('CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role; CREATE TABLE "_prisma_migrations" (id TEXT PRIMARY KEY);');
 const base=new URL('../../../prisma/migrations/',import.meta.url);
 for(const dir of readdirSync(base).filter(n=>/^\d/.test(n)).sort())await db.exec(readFileSync(new URL(dir+'/migration.sql',base),'utf8'));
 for(const tabela of ['ConfiguracaoCobranca','DisparoMensalidade']) {
 const {rows}=await db.query<{acesso:boolean;rls:boolean}>(`SELECT has_table_privilege('anon','"${tabela}"','SELECT') acesso,relrowsecurity rls FROM pg_class WHERE oid='"${tabela}"'::regclass`);
 assert.equal(rows[0].acesso,false);assert.equal(rows[0].rls,true);
 }
 const server=new PGLiteSocketServer({db,host:'127.0.0.1',port:0,maxConnections:4});await server.start();
 const repo=new PrismaRepository('postgresql://postgres@'+server.getServerConn()+'/postgres');limpar=async()=>{await repo.close();await server.stop();await db.close();};await cenarios(repo);
});
test('migração SQLite 31 preserva as 30 anteriores e pode ser reaplicada sem duplicação',()=>{
 const db=new DatabaseSync(':memory:');try{db.exec('PRAGMA foreign_keys=ON');migrateSqlite(db,undefined,sqliteMigrations.slice(0,30));
 const tabelas=db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name!='_tatame_migrations' ORDER BY name").all().map(r=>String(r.name));
 const snapshot=()=>tabelas.map(t=>db.prepare(`SELECT * FROM "${t}" ORDER BY 1`).all());const antes=snapshot();
 assert.deepEqual(migrateSqlite(db).applied,sqliteMigrations.filter(m=>m.version>30).map(m=>m.version));assert.deepEqual(snapshot(),antes);assert.deepEqual(migrateSqlite(db).applied,[]);
 assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 }finally{db.close();}
});
test('Meta: texto editado gera outro modelo, exige corpo aprovado como Utilidade e submete só o rascunho',async()=>{
 const texto=cobrancaPadrao.mensagemPendencia,nome=nomeModeloCobranca(texto),cfg={versao:'v27.0',token:'token_ficticio',contaId:'123456789',telefoneId:'987654321',modelo:'legado',origemApp:'https://tatame.test'};
 assert.notEqual(nome,nomeModeloCobranca(texto+' Outro texto.'));
 let status='RASCUNHO',categoria='UTILITY',posts=0,envios=0;
 const request:typeof fetch=async(input,init)=>{
  if(String(input).endsWith('/messages')){envios++;return Response.json({messages:[{id:'wamid.teste'}]});}
  if(init?.method==='POST') {posts++;const body=JSON.parse(String(init.body));assert.equal(body.name,nome);assert.equal(body.category,'UTILITY');assert.equal(body.components[0].text,texto.replace('{link}','{{1}}'));status='PENDING';return Response.json({id:'12345'});}
  return Response.json({data:status==='RASCUNHO'?[]:[{name:nome,status,category:categoria,language:'pt_BR',components:[{type:'BODY',text:texto.replace('{link}','{{1}}')}]}]});
 };
 await submeterModeloCobranca(cfg,texto,cfg.origemApp,request);await submeterModeloCobranca(cfg,texto,cfg.origemApp,request);assert.equal(posts,1);
 const transporte=transporteMeta(cfg,request);
 assert.equal((await transporte.enviar(telefone,'',true,texto)).situacao,'falhou');assert.equal(envios,0);
 status='APPROVED';categoria='MARKETING';assert.equal((await consultarModeloCobranca(cfg,texto,request)).aprovado,false);
 assert.equal((await transporte.enviar(telefone,'',true,texto)).situacao,'falhou');assert.equal(envios,0);
 categoria='UTILITY';assert.equal((await transporte.enviar(telefone,'',true,texto,async()=>false)).motivo,'pendencia_regularizada');assert.equal(envios,0);
 assert.equal((await transporte.enviar(telefone,'',true,texto,async()=>true)).situacao,'aceito');assert.equal(envios,1);
});

test('aluno não edita regras/modelos; portal usa mensagem própria persistente e libera após baixa',async t=>{
 const repo=new SqliteRepository(':memory:');t.after(()=>repo.close());const api=request(createApp(repo));
 const {aluno,mensalidade}=await preparar(repo),usuarioId=randomUUID(),token='a'.repeat(43);
 await repo.update('Mensalidade',mensalidade.id,{dataVencimento:anterior(3)});
 await repo.insert('Usuario',{id:usuarioId,nome:aluno.nome,email:aluno.email,perfil:'aluno',alunoId:aluno.id,senhaHash:'fixture',conviteHash:null,conviteExpiraEm:null,criadoEm:iso});
 await repo.insert('Sessao',{id:randomUUID(),usuarioId,tokenHash:tokenHash(token),credencialHash:tokenHash('fixture'),expiraEm:'2099-01-01',criadoEm:iso});
 const alunoApi=()=>api.get('/api/portal').set('Cookie','tatame_sessao='+token);
 await api.put('/api/configuracoes/cobranca').send({...cobrancaPadrao,diasBloqueio:3,mensagemBloqueio:'Regularize sua mensalidade. Procure a academia.'}).expect(200);
 for(const rota of ['/api/configuracoes/cobranca','/api/configuracoes/cobranca/modelos']){
   await api.get(rota).set('Cookie','tatame_sessao='+token).expect(403);
   await api.put(rota).set('Cookie','tatame_sessao='+token).send({}).expect(403);
 }
 await api.post('/api/configuracoes/cobranca/modelos').set('Cookie','tatame_sessao='+token).send({}).expect(403);
 const bloqueio=(await alunoApi().expect(200)).body;assert.equal(bloqueio.bloqueado,true);assert.equal(bloqueio.mensagem,'Regularize sua mensalidade. Procure a academia.');
 assert.deepEqual((await alunoApi().expect(200)).body,bloqueio);
 await repo.update('Mensalidade',mensalidade.id,{dataPagamento:today()});assert.equal((await alunoApi().expect(200)).body.bloqueado,false);
});


test('agendador personaliza cada aluno com seu próprio nome e vencimento, sem misturar cobranças',async t=>{
 const repo=new SqliteRepository(':memory:');t.after(()=>repo.close());
 const a=await preparar(repo),b=await preparar(repo);
 await repo.update('Aluno',a.aluno.id,{nome:'Ana Souza'});await repo.update('Aluno',b.aluno.id,{nome:'Bruno Lima'});
 await repo.update('Mensalidade',b.mensalidade.id,{dataVencimento:'2026-12-23'});
 const autor=await repo.insert('Usuario',{id:randomUUID(),nome:'Admin fictício',email:randomUUID()+'@teste.invalid',perfil:'admin',alunoId:null,senhaHash:'fixture',conviteHash:null,conviteExpiraEm:null,criadoEm:iso});
 const mensagem='Oi, {nome}! Vencimento {data}. Veja: {link}';
 await repo.saveCobranca({id:'principal',...cobrancaPadrao,mensagemVencimento:mensagem,mensagemPendencia:mensagem,horarios:'["09:00"]',atualizadoEm:iso,atualizadoPorId:autor.id});
 const enviados:string[]=[];
 const transporte:TransporteLembrete={nome:'waha',async resolver(numero){return {destino:numero};},async enviar(_numero,texto){enviados.push(texto);return {situacao:'aceito',motivo:null};}};
 await processarLembretes(repo,{origemApp:'https://tatame.test',autorizacoes:{[a.aluno.id]:telefone,[b.aluno.id]:telefone},transporte},data,'09:00');
 assert.deepEqual(enviados.sort(),['Oi, Ana! Vencimento 24/12/2026. Veja: https://tatame.test','Oi, Bruno! Vencimento 23/12/2026. Veja: https://tatame.test']);
});
