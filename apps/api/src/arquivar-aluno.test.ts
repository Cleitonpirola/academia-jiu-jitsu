import {verificarArquivo} from './fixtures/arquivo-aluno.js';
import {it} from 'node:test';
import assert from 'node:assert/strict';
import supertest from 'supertest';
import {SqliteRepository} from './repository.js';
import {createApp,request} from './test-auth-helper.js';
import {ADMIN_INICIAL_ID} from './modules/auth/routes.js';
it('arquivo SQLite é atômico, idempotente e preserva cobranças, presença, check-ins e graduação',async()=>{
 const repo=new SqliteRepository(':memory:');try{createApp(repo);await verificarArquivo(repo,ADMIN_INICIAL_ID);}finally{await repo.close();}
});
it('API arquiva, lista e restaura sem exclusão física nem reativação implícita',async()=>{
 const repo=new SqliteRepository(':memory:');try{
  const app=createApp(repo);
  const input={nome:'Aluno teste',email:'arquivo@teste.invalid',telefone:'11999999999',dataNascimento:'1990-01-01',dataMatricula:'2020-01-01',situacao:'ativo'};
  const aluno=(await request(app).post('/api/alunos').send(input).expect(201)).body;
  await supertest(app).delete('/api/alunos/'+aluno.id).set('X-Tatame-Request','1').expect(401);
  await request(app).delete('/api/alunos/'+aluno.id).expect(204);
  const ficha=(await request(app).get('/api/alunos/'+aluno.id).expect(200)).body;assert.ok(ficha.arquivadoEm);
  assert.ok((await request(app).get('/api/alunos').expect(200)).body.find((a:{id:string})=>a.id===aluno.id).arquivadoEm);
  await request(app).put('/api/alunos/'+aluno.id).send({...input,situacao:'ativo'}).expect(409);
  await request(app).patch('/api/alunos/'+aluno.id+'/restaurar').send({situacao:'ativo'}).expect(400);
  await request(app).patch('/api/alunos/'+aluno.id+'/restaurar').send({}).expect(204);
  const restaurado=(await request(app).get('/api/alunos/'+aluno.id).expect(200)).body;
  assert.equal(restaurado.situacao,'inativo');assert.equal(restaurado.arquivadoEm,null);
  await request(app).put('/api/alunos/'+aluno.id).send({...input,situacao:'ativo'}).expect(200);
 }finally{await repo.close();}
});
