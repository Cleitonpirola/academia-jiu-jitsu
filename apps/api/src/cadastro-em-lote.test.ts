import assert from 'node:assert/strict';
import {it} from 'node:test';
import {randomUUID} from 'node:crypto';
import {today} from './domain.js';
import {SqliteRepository} from './repository.js';
import {createApp,request} from './test-auth-helper.js';

const aluno = (email: string, bolsista=false) => ({nome:'Aluno fictício',email,telefone:'11900000000',dataNascimento:'2000-01-01',dataMatricula:today(),bolsista});
const primeiraMensalidade={valorCentavos:30000,dataVencimento:today()};

it('registra a primeira mensalidade e preserva a isenção ao cadastrar um lote', async t => {
  const repo = new SqliteRepository(':memory:');
  t.after(()=>repo.close());
  const api=request(createApp(repo));
  const alunos=[aluno('pagante@teste.invalid'),aluno('bolsista@teste.invalid',true)];
  const resultado=await api.post('/api/alunos/lote').send({alunos,primeiraMensalidade}).expect(201);
  assert.deepEqual(resultado.body,{alunos:2,mensalidades:1});
  const cadastros=await repo.list('Aluno');
  const cobrancas=await repo.list('Mensalidade');
  assert.equal(cobrancas[0].alunoId,cadastros.find(a=>a.email===alunos[0].email)?.id);
  assert.equal(cobrancas[0].valorCentavos,30000);
  const original = cadastros[0];
  await assert.rejects(repo.saveNovosAlunos([
    {aluno:{...original,id:randomUUID(),email:'rollback@teste.invalid'}},
    {aluno:{...original,id:randomUUID()}},
  ]));
  await api.post('/api/alunos/lote').send({alunos:[aluno('novo@teste.invalid'),alunos[0]],primeiraMensalidade}).expect(409);
  await api.post('/api/alunos/lote').send({alunos:[aluno('novo@teste.invalid'),aluno('invalido')]}).expect(400);
  assert.equal((await repo.list('Aluno')).length,2);
  assert.equal((await repo.list('Mensalidade')).length,1);
  const individual=await api.post('/api/alunos').send({...aluno('individual@teste.invalid'),situacao:'ativo',primeiraMensalidade}).expect(201);
  assert.ok((await repo.list('Mensalidade')).some(m=>m.alunoId===individual.body.id));
});
