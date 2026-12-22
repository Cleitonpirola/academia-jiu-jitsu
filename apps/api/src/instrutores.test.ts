import {it} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {SqliteRepository} from './repository.js';
import {createApp,request} from './test-auth-helper.js';

it('somente roxa/marrom/preta podem ser liberadas, com título correto e proteção contra chamadas diretas',async()=>{
  const repo=new SqliteRepository(':memory:'),app=createApp(repo);
  try{
    const casos=[['Branca',null],['Adulto Faixa Azul',null],['Infantil Faixa Verde / Preta',null],['Cinza e Preta',null],['Vermelha e Preta',null],['Roxa','instrutor'],['Adulto Faixa Roxa','instrutor'],['Marrom','instrutor'],['Adulto Faixa Marrom','instrutor'],['Preta','professor'],['Adulto Faixa Preta','professor']] as const;
    for(const [faixa,funcao] of casos){
      const email=`${randomUUID()}@teste.invalid`;
      const aluno=(await request(app).post('/api/alunos').send({nome:'Aluno '+faixa,email,telefone:'11900000000',dataNascimento:'2000-01-01',dataMatricula:'2020-01-01',situacao:'ativo',faixa}).expect(201)).body;
      const id=randomUUID();await repo.insert('Usuario',{id,nome:aluno.nome,email,perfil:'aluno',alunoId:aluno.id,senhaHash:'hash-preservado',conviteHash:null,conviteExpiraEm:null,criadoEm:'2026-01-01',desativadoEm:null});
      const acesso=(await request(app).get(`/api/professores/alunos/${aluno.id}`).expect(200)).body;
      assert.equal(acesso.funcao,funcao,faixa);assert.equal(acesso.disponivel,Boolean(funcao));assert.equal(acesso.professor,false);
      const candidatos=(await request(app).get('/api/professores/candidatos').expect(200)).body;
      assert.equal(candidatos.some((a:{id:string})=>a.id===aluno.id),Boolean(funcao),faixa);
      if(!funcao){
        await request(app).post('/api/professores').send({alunoId:aluno.id}).expect(409);
        await request(app).put(`/api/professores/alunos/${aluno.id}`).send({professor:true}).expect(409);
        assert.equal((await repo.get('Usuario',id))!.perfil,'aluno');
        continue;
      }
      const liberado=(await request(app).post('/api/professores').send({alunoId:aluno.id}).expect(200)).body;
      assert.equal(liberado.funcao,funcao);assert.equal(liberado.id,id);
      assert.equal((await request(app).get(`/api/professores/alunos/${aluno.id}`).expect(200)).body.funcao,funcao);
      assert.equal((await request(app).get('/api/professores').expect(200)).body.find((p:{id:string})=>p.id===id).funcao,funcao);
      await request(app).put(`/api/professores/alunos/${aluno.id}`).send({professor:false}).expect(200);
      assert.equal((await repo.get('Usuario',id))!.senhaHash,'hash-preservado');
    }
  }finally{await repo.close();}
});

it('título acompanha a faixa atual sem nova conta; cadastro irregular não impede retirar acesso',async()=>{
  const repo=new SqliteRepository(':memory:'),app=createApp(repo);
  try{
    const aluno=(await request(app).post('/api/alunos').send({nome:'Instrutor da equipe',email:'instrutor@teste.invalid',telefone:'11900000000',dataNascimento:'2000-01-01',dataMatricula:'2020-01-01',situacao:'ativo',faixa:'Adulto Faixa Marrom'}).expect(201)).body;
    const id=randomUUID();await repo.insert('Usuario',{id,nome:aluno.nome,email:aluno.email,perfil:'aluno',alunoId:aluno.id,senhaHash:'hash',conviteHash:null,conviteExpiraEm:null,criadoEm:'2026-01-01',desativadoEm:null});
    await request(app).post('/api/professores').send({alunoId:aluno.id}).expect(200);
    const preta=(await repo.list('FaixaGraduacao')).find(f=>f.nome==='Adulto Faixa Preta')!;
    await repo.update('Aluno',aluno.id,{faixaId:preta.id,faixa:preta.nome,grauId:null});
    assert.equal((await request(app).get('/api/professores').expect(200)).body[0].funcao,'professor');
    const branca=(await repo.list('FaixaGraduacao')).find(f=>f.nome==='Adulto Faixa Branca')!;
    await repo.update('Aluno',aluno.id,{faixaId:branca.id,faixa:branca.nome,grauId:null});
    assert.equal((await request(app).get(`/api/professores/alunos/${aluno.id}`).expect(200)).body.disponivel,false);
    await request(app).put(`/api/professores/alunos/${aluno.id}`).send({professor:true}).expect(409);
    await request(app).patch(`/api/professores/${id}/situacao`).send({ativo:false}).expect(200);
    assert.equal((await repo.get('Usuario',id))!.perfil,'aluno');
  }finally{await repo.close();}
});
