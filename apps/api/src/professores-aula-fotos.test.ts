import {it} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import supertest from 'supertest';
import type {Aluno,Aula} from '@tatame/shared';
import type {Usuario} from './modules/auth/models.js';
import {professoresDaAgenda} from './modules/equipe/professores-aula.js';
import {SqliteRepository} from './repository.js';
import {createApp,request} from './test-auth-helper.js';
const now=new Date().toISOString();
const aluno:Aluno={id:randomUUID(),nome:'Bruno Lima',email:'bruno@example.com',telefone:'11900000000',dataNascimento:'1990-01-01',faixa:'Roxa',dataMatricula:'2020-01-01',situacao:'ativo',criadoEm:now};
const usuario:Usuario={id:randomUUID(),nome:aluno.nome,email:aluno.email,perfil:'professor',alunoId:aluno.id,senhaHash:'fixture',conviteHash:null,conviteExpiraEm:null,criadoEm:now};
const aula:Aula={id:randomUUID(),titulo:'Treino',dataAula:'2027-01-01',horaInicio:'12:00',horaFim:'13:00',professor:'Bruno Lima',origem:'extra',origemHorarioId:null,turmaId:null,turmaNome:null,situacao:'agendada',motivoCancelamento:null,canceladaEm:null,criadoEm:now};
it('professores da agenda respeitam ordem e aula, nomes únicos e fallback legado',()=>{
 const registros=[{id:randomUUID(),aulaId:aula.id,nome:'Convidado',ordem:1},{id:randomUUID(),aulaId:aula.id,nome:'  BRUNO  Lima ',ordem:0}];
 const resolver=professoresDaAgenda(registros,[usuario],[aluno]);
 assert.deepEqual(resolver(aula),[{nome:'  BRUNO  Lima ',fotoUrl:`/api/equipe/professores/${usuario.id}/foto`},{nome:'Convidado',fotoUrl:null}]);
 assert.deepEqual(resolver({...aula,id:randomUUID(),professor:'Nome antigo'}),[{nome:'Nome antigo',fotoUrl:null}]);
 assert.ok(!JSON.stringify(resolver(aula)).includes('example.com'));
});
it('nomes duplicados, acesso retirado e cadastro inativo não associam foto errada',()=>{
 for(const [usuarios,alunos] of [
  [[usuario,{...usuario,id:randomUUID(),alunoId:null}],[aluno]],
  [[{...usuario,desativadoEm:now}],[aluno]],
  [[usuario],[{...aluno,situacao:'inativo' as const}]],
  [[{...usuario,perfil:'aluno' as const}],[aluno]],
 ] as [Usuario[],Aluno[]][])assert.equal(professoresDaAgenda([],usuarios,alunos)(aula)[0].fotoUrl,null);
});
it('foto de professor protege autenticação e usa o perfil vinculado ou legado',async()=>{
 const repo=new SqliteRepository(':memory:');try{
  await repo.insert('Aluno',aluno);await repo.insert('Usuario',usuario);
  const imagem='data:image/jpeg;base64,'+readFileSync(new URL('./fixtures/avatar-teste.jpg',import.meta.url)).toString('base64');
  await repo.saveFotoPerfil({id:aluno.id,alunoId:aluno.id,usuarioId:null,imagem,atualizadoEm:now});
  const app=createApp(repo),url=`/api/equipe/professores/${usuario.id}/foto`;
  await supertest(app).get(url).expect(401);
  await request(app).get(url).expect(200).expect('Content-Type',/image\/jpeg/).expect('Cache-Control','private, no-store');
  const legado={...usuario,id:randomUUID(),alunoId:null,email:'legado@example.com'};await repo.insert('Usuario',legado);
  await repo.saveFotoPerfil({id:legado.id,alunoId:null,usuarioId:legado.id,imagem,atualizadoEm:now});
  await request(app).get(`/api/equipe/professores/${legado.id}/foto`).expect(200);
  await repo.update('Usuario',usuario.id,{desativadoEm:now});await request(app).get(url).expect(404);
  await repo.update('Usuario',legado.id,{perfil:'admin'});await request(app).get(`/api/equipe/professores/${legado.id}/foto`).expect(404);
 }finally{await repo.close();}
});
