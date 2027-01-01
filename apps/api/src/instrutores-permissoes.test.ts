import {it} from 'node:test';
import assert from 'node:assert/strict';
import http from 'supertest';
import {randomUUID} from 'node:crypto';
import {SqliteRepository} from './repository.js';
import {createApp,request} from './test-auth-helper.js';
import {COOKIE} from './modules/auth/routes.js';
import {newToken,tokenHash} from './modules/auth/password.js';
import {today} from './domain.js';

async function preparar() {
 const repo=new SqliteRepository(':memory:'),app=createApp(repo);
 const aluno=(await request(app).post('/api/alunos').send({nome:'Instrutor teste',email:'instrutor@teste.invalid',telefone:'11999999999',dataNascimento:'1990-01-01',faixa:'Adulto Faixa Roxa',situacao:'ativo',dataMatricula:'2020-01-01'}).expect(201)).body;
 const id=randomUUID(),token=newToken();
 await repo.insert('Usuario',{id,nome:aluno.nome,email:aluno.email,perfil:'professor',alunoId:aluno.id,senhaHash:'fixture',conviteHash:null,conviteExpiraEm:null,criadoEm:today()});
 await repo.insert('Sessao',{id:randomUUID(),usuarioId:id,tokenHash:tokenHash(token),credencialHash:tokenHash('fixture'),expiraEm:'2099-01-01',criadoEm:today()});
 const aulaId=randomUUID();await repo.createAula({id:aulaId,titulo:'Aula de teste',dataAula:today(),horaInicio:'12:00',horaFim:'13:00',professor:'Equipe',origem:'extra',origemHorarioId:null,turmaId:null,turmaNome:null,situacao:'agendada',motivoCancelamento:null,canceladaEm:null,criadoEm:new Date().toISOString()},[]);
 const cliente=http(app),cookie=`${COOKIE}=${token}`;
 const get=(path:string)=>cliente.get(path).set('Cookie',cookie);
 const put=(path:string,body:object)=>cliente.put(path).set('Cookie',cookie).set('X-Tatame-Request','1').send(body);
 return {repo,app,id,aluno,aulaId,get,put,cookie};
}

it('instrutor novo ou existente sem permissões só acessa chamada e a própria área de aluno',async()=>{
 const {repo,app,id,aluno,aulaId,get,put,cookie}=await preparar();
 try {
  assert.deepEqual((await get('/api/auth/estado').expect(200)).body.usuario.permissoesInstrutor,{alunos:false,graduacoes:false,treinos:false});
  for(const path of ['/api/alunos','/api/turmas','/api/graduacoes/graduandos','/api/graduacoes/pendencias',`/api/alunos/${aluno.id}/graduacao`,`/api/auth/alunos/${aluno.id}/convite`,'/api/professores','/api/mensalidades','/api/configuracoes/academia','/api/equipe/aniversariantes?periodo=semana'])await get(path).expect(403);
  await get(`/api/AUTH/ALUNOS/${aluno.id}/convite`).expect(403);
  await get('/api/portal').expect(200);await get('/api/portal/graduacao').expect(200);await get('/api/graduacoes').expect(200);await get('/api/aulas').expect(200);
  const chamada=(await get('/api/aulas/alunos-chamada').expect(200)).body;
  assert.deepEqual(Object.keys(chamada[0]).sort(),['dataMatricula','id','nome','situacao']);
  await put(`/api/aulas/${aulaId}/chamada/${aluno.id}`,{presente:true}).expect(201);
  assert.equal((await repo.list('PresencaAula'))[0].presente,true);
  await http(app).post('/api/alunos').set('Cookie',cookie).set('X-Tatame-Request','1').send({}).expect(403);
  await http(app).patch(`/api/aulas/${aulaId}/nome`).set('Cookie',cookie).set('X-Tatame-Request','1').send({titulo:'Alteração indevida'}).expect(403);
  await http(app).delete(`/api/aulas/${aulaId}/checkins/${aluno.id}`).set('Cookie',cookie).set('X-Tatame-Request','1').expect(403);
  await put(`/api/alunos/${aluno.id}/graduacao`,{}).expect(403);
  await put(`/api/professores/${id}/permissoes`,{alunos:true,graduacoes:true,treinos:true}).expect(403);
 }finally{await repo.close();}
});

it('admin libera cada função e revoga na mesma sessão, sem conceder financeiro ou gestão de permissões',async()=>{
 const {repo,app,id,aluno,get,put}=await preparar();
 try {
  const salvar=(permissoes:object)=>request(app).put(`/api/professores/${id}/permissoes`).send(permissoes);
  const sessoes=await repo.list('Sessao');
  await salvar({alunos:true,graduacoes:false,treinos:false}).expect(200);
  await get('/api/alunos').expect(200);await get('/api/turmas').expect(403);await get('/api/graduacoes/graduandos').expect(403);
  await put(`/api/alunos/${aluno.id}`,{...aluno,faixa:'Adulto Faixa Preta'}).expect(403);
  await salvar({alunos:false,graduacoes:true,treinos:false}).expect(200);
  await get('/api/alunos').expect(403);await get('/api/graduacoes/graduandos').expect(200);await get(`/api/alunos/${aluno.id}/graduacao`).expect(200);
  await salvar({alunos:false,graduacoes:false,treinos:true}).expect(200);
  await get('/api/turmas').expect(200);await get('/api/alunos').expect(403);
  await salvar({alunos:true,graduacoes:true,treinos:true}).expect(200);
  await get('/api/mensalidades').expect(403);await get('/api/professores').expect(403);
  await salvar({alunos:false,graduacoes:false,treinos:false}).expect(200);
  await get('/api/alunos').expect(403);await get('/api/turmas').expect(403);await get('/api/graduacoes/graduandos').expect(403);
  assert.deepEqual(await repo.list('Sessao'),sessoes);
  await salvar({alunos:true,graduacoes:false,treinos:false,perfil:'admin'}).expect(400);
  await salvar({alunos:'sim',graduacoes:false,treinos:false}).expect(400);
  await repo.update('Usuario',id,{permissoesInstrutor:'JSON inválido'});
  await get('/api/alunos').expect(403);
 }finally{await repo.close();}
});
