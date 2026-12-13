import {afterEach,beforeEach,describe,it} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createApp,request} from './test-auth-helper.js';
import {SqliteRepository} from './repository.js';
import {today} from './domain.js';
import {fimAgenda,MOTIVO_GRADE,planejarAgenda} from './modules/aulas/agenda-automatica.js';
import {COOKIE} from './modules/auth/routes.js';
import {tokenHash} from './modules/auth/password.js';

const deslocar=(dia:string,n:number)=>{const d=new Date(dia+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
describe('Agenda automática da grade',()=>{
 let repo:SqliteRepository,app:ReturnType<typeof createApp>;
 const hoje=today();
 const input={nome:'Treino fixo',professor:'Mestre de teste',situacao:'ativo',alunoIds:[] as string[],horarios:[{diaSemana:new Date(hoje+'T12:00:00Z').getUTCDay(),horaInicio:'18:00',horaFim:'19:00',cidade:'Aguaí'}]};
 const criar=async(body=input)=>(await request(app).post('/api/turmas').send(body).expect(201)).body;
 const agenda=async()=>(await request(app).get('/api/aulas').expect(200)).body as {id:string;dataAula:string;situacao:string;cidade:string;titulo:string}[];
 const aluno=()=>repo.insert('Aluno',{id:randomUUID(),nome:'Aluno de teste',email:randomUUID()+'@example.invalid',telefone:'11999990000',dataNascimento:'2000-01-01',dataMatricula:'2020-01-01',faixa:'Branca',situacao:'ativo',criadoEm:new Date().toISOString()});
 beforeEach(()=>{repo=new SqliteRepository(':memory:');app=createApp(repo,{agendaAutomatica:true});});
 afterEach(()=>repo.close());
 it('salvar grade ativa já cria os encontros dos próximos 60 dias, sem presenças ou cobranças',async()=>{
  const a=await aluno();await criar({...input,alunoIds:[a.id]});
  const aulas=await repo.list('Aula');assert.equal(aulas.length,9);
  assert(aulas.every(x=>x.dataAula>=hoje&&x.dataAula<=fimAgenda(hoje)&&x.cidade==='Aguaí'));
  assert.equal((await repo.list('AulaAlunoPrevisto')).length,9);
  assert.equal((await repo.list('AulaProfessor')).length,9);
  for(const table of ['Mensalidade','PresencaAula','DebitoAula','CheckinAula'] as const)assert.deepEqual(await repo.list(table),[]);
 });
 it('consultas concorrentes e repetidas não duplicam encontros ou suas previsões',async()=>{
  await criar();const ids=(await agenda()).map(a=>a.id);
  await Promise.all(Array.from({length:5},()=>agenda()));assert.deepEqual((await agenda()).map(a=>a.id),ids);
 });
 it('grade inativa não gera encontros; ativar disponibiliza, desativar recolhe e reativar restaura',async()=>{
  const t=await criar({...input,situacao:'inativo'});assert.deepEqual(await agenda(),[]);
  await request(app).patch('/api/turmas/'+t.id+'/situacao').send({situacao:'ativo'}).expect(200);assert.equal((await agenda()).length,9);
  await request(app).patch('/api/turmas/'+t.id+'/situacao').send({situacao:'inativo'}).expect(200);assert((await agenda()).every(a=>a.situacao==='cancelada'));
  await request(app).patch('/api/turmas/'+t.id+'/situacao').send({situacao:'ativo'}).expect(200);assert((await agenda()).every(a=>a.situacao==='agendada'));
 });
 it('cancelamento manual continua cancelado depois de consultas e mudanças na grade',async()=>{
  const t=await criar();const a=(await agenda())[1];
  await request(app).patch(`/api/aulas/${a.id}/cancelamento`).send({motivo:'Feriado na cidade'}).expect(200);
  await request(app).put('/api/turmas/'+t.id).send({...input,professor:'Outro professor'}).expect(200);
  assert.equal((await agenda()).find(x=>x.id===a.id)!.situacao,'cancelada');
 });
 it('ajusta encontros automáticos livres, preservando check-in e edição individual',async()=>{
  const estudante=await aluno(),t=await criar();const aulas=await agenda();
  const protegida=aulas[1],editada=aulas[2],livre=aulas[3];
  await repo.saveCheckin(protegida.id,estudante.id,new Date().toISOString());
  await request(app).patch(`/api/aulas/${editada.id}/nome`).send({titulo:'Seminário especial'}).expect(200);
  await request(app).put('/api/turmas/'+t.id).send({...input,nome:'Treino alterado',horarios:[{...input.horarios[0],horaFim:'19:30',cidade:'São João'}]}).expect(200);
  assert.equal((await repo.get('Aula',livre.id))!.cidade,'São João');
  assert.equal((await repo.get('Aula',protegida.id))!.cidade,'Aguaí');
  assert.equal((await repo.get('Aula',editada.id))!.titulo,'Seminário especial');
  assert.equal((await repo.list('CheckinAula')).length,1);
 });
 it('retirar horário cancela somente automáticos livres e conserva extras e reservas',async()=>{
  const estudante=await aluno(),t=await criar(),aulas=await agenda();
  await repo.saveCheckin(aulas[1].id,estudante.id,new Date().toISOString());
  const extra={id:randomUUID(),turmaId:t.id,titulo:'Treino extra',dataAula:deslocar(hoje,1),horaInicio:'17:00',horaFim:'18:00'};
  await request(app).post('/api/aulas/personalizadas').send(extra).expect(201);
  await request(app).put('/api/turmas/'+t.id).send({...input,horarios:[{...input.horarios[0],horaInicio:'20:00',horaFim:'21:00'}]}).expect(200);
  assert.equal((await repo.get('Aula',aulas[0].id))!.motivoCancelamento,MOTIVO_GRADE);
  assert.equal((await repo.get('Aula',aulas[1].id))!.situacao,'agendada');
  assert.equal((await repo.get('Aula',extra.id))!.situacao,'agendada');
  assert.equal((await repo.list('CheckinAula')).length,1);
 });
 it('publicações anteriores são preservadas e não são duplicadas pela automação',async()=>{
  app=createApp(repo,{agendaAutomatica:false});const t=await criar();
  const antiga=(await request(app).post('/api/aulas/da-grade').send({horarioId:t.horarios[0].id,dataAula:hoje}).expect(201)).body;
  app=createApp(repo,{agendaAutomatica:true});await agenda();
  assert.equal((await repo.list('Aula')).length,9);assert.equal((await repo.get('Aula',antiga.id))!.id,antiga.id);
  await request(app).put('/api/turmas/'+t.id).send({...input,nome:'Novo nome'}).expect(200);
  assert.equal((await repo.get('Aula',antiga.id))!.titulo,'Treino fixo');
 });
 it('falha na geração reverte também a gravação da turma e dos horários',async()=>{
  repo.db.exec("CREATE TRIGGER falha_agenda BEFORE INSERT ON Aula BEGIN SELECT RAISE(ABORT, 'falha fictícia'); END");
  await request(app).post('/api/turmas').send(input).expect(500);
  assert.deepEqual(await repo.list('Turma'),[]);assert.deepEqual(await repo.list('HorarioTurma'),[]);assert.deepEqual(await repo.list('Aula'),[]);
 });
 it('aluno encontra o treino e faz check-in sem publicar nenhum encontro manualmente',async()=>{
  const estudante=await aluno(),usuario=randomUUID(),senha='fixture',token='z'.repeat(43);
  await repo.insert('Usuario',{id:usuario,nome:estudante.nome,email:estudante.email,perfil:'aluno',alunoId:estudante.id,senhaHash:senha,conviteHash:null,conviteExpiraEm:null,criadoEm:new Date().toISOString()});
  await repo.insert('Sessao',{id:randomUUID(),usuarioId:usuario,tokenHash:tokenHash(token),credencialHash:tokenHash(senha),expiraEm:'2099-01-01T00:00:00Z',criadoEm:new Date().toISOString()});
  await criar();
  const portal=await request(app).get('/api/portal').set('Cookie',`${COOKIE}=${token}`).expect(200);
  assert.equal(portal.body.aulas.length,9);
  const checkin=await request(app).put(`/api/portal/aulas/${portal.body.aulas[1].id}/checkin`).set('Cookie',`${COOKIE}=${token}`).send({}).expect(200);
  assert.equal(checkin.body.alunoId,estudante.id);assert.equal((await repo.list('CheckinAula')).length,1);
 });
 it('renova o horizonte e não preenche passado, inclusive na virada do ano',async()=>{
  await criar();await repo.sincronizarAgendaGrade(deslocar(hoje,7),fimAgenda(deslocar(hoje,7)),new Date().toISOString());
  assert.equal((await repo.list('Aula')).length,10);
  assert.equal(fimAgenda('2026-12-01'),'2027-01-29');
  assert.equal(fimAgenda('2028-02-01'),'2028-03-31');
  const contexto={turmas:[],horarios:[],vinculos:[],alunos:[],aulas:[],protegidas:new Set<string>()};
  assert.deepEqual(planejarAgenda(contexto,hoje,fimAgenda(hoje),new Date().toISOString()).criar,[]);
 });
});
