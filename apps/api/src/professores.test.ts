import {it} from 'node:test';
import assert from 'node:assert/strict';
import http from 'supertest';
import {randomUUID} from 'node:crypto';
import {SqliteRepository} from './repository.js';
import {createApp,request} from './test-auth-helper.js';
import {today} from './domain.js';
import {COOKIE} from './modules/auth/routes.js';

const senha='senha exclusiva para o professor de teste';
const cadastro={nome:'Aluno do professor',email:'aluno.professor@teste.invalid',telefone:'11900000000',dataNascimento:'2000-01-01',dataMatricula:'2020-01-01',situacao:'ativo'};
async function preparar(){
  const repo=new SqliteRepository(':memory:'),app=createApp(repo);
  const criado=await request(app).post('/api/professores').send({nome:'Professor de teste',email:'professor@teste.invalid'}).expect(201);
  const ativado=await http(app).post('/api/auth/ativar').set('X-Tatame-Request','1').send({token:criado.body.token,senha}).expect(200);
  assert.equal(ativado.body.usuario.perfil,'professor');
  const cookie=(ativado.headers['set-cookie'] as unknown as string[])[0].split(';')[0];
  const client=()=>{
    const r=http(app);return {
      get:(p:string)=>r.get(p).set('Cookie',cookie),
      post:(p:string)=>r.post(p).set('Cookie',cookie).set('X-Tatame-Request','1'),
      put:(p:string)=>r.put(p).set('Cookie',cookie).set('X-Tatame-Request','1'),
      delete:(p:string)=>r.delete(p).set('Cookie',cookie).set('X-Tatame-Request','1'),
    };
  };
  return{repo,app,client,id:criado.body.professor.id,cookie};
}

it('administrador cadastra professor e gera convite próprio de uso único sem promover contas existentes',async()=>{
  const {repo,app,id}=await preparar();try{
    const lista=(await request(app).get('/api/professores').expect(200)).body;
    assert.deepEqual(Object.keys(lista[0]).sort(),['acessoAtivado','ativo','email','id','nome']);
    assert.equal(lista[0].acessoAtivado,true);
    await request(app).post('/api/professores').send({nome:'Outro',email:'outro@teste.invalid',perfil:'admin'}).expect(400);
    await request(app).post('/api/professores').send({nome:'Duplicado',email:'PROFESSOR@teste.invalid'}).expect(409);
    await request(app).post(`/api/professores/${id}/convite`).send({}).expect(409);
    await request(app).patch(`/api/professores/${(await repo.list('Usuario')).find(u=>u.perfil==='admin')!.id}/situacao`).send({ativo:false}).expect(404);
    assert.equal((await repo.list('Usuario')).filter(u=>u.perfil==='admin').length,1);
  }finally{await repo.close();}
});
it('professor é bloqueado nas rotas administrativas, inclusive chamadas diretas e alterações financeiras',async()=>{
  const {repo,app,client}=await preparar();try{
    for(const p of ['/api/mensalidades','/api/dashboard','/api/health','/api/analytics','/api/analises','/api/debitos','/api/professores','/api/tecnicas','/api/comunicados','/api/armazenamento','/api/configuracoes/academia','/api/graduacoes/regras','/api/matriculas'])await client().get(p).expect(403);
    await client().post('/api/professores').send({nome:'Ataque',email:'ataque@teste.invalid'}).expect(403);
    await client().post('/api/graduacoes/faixas').send({}).expect(403);
    await client().put('/api/configuracoes/academia').send({exibirControlePlanos:true}).expect(403);
    await client().post('/api/tecnicas/videos').send({}).expect(403);
    await client().post('/api/comunicados').send({}).expect(403);
    await client().post('/api/alunos/lote').send({alunos:[]}).expect(403);
    const aluno=(await client().post('/api/alunos').send(cadastro).expect(201)).body;
    for(const body of [{bolsista:true},{primeiraMensalidade:{valorCentavos:1,dataVencimento:today()}},{limiteAulasMensal:99}])await client().put(`/api/alunos/${aluno.id}`).send({...cadastro,...body}).expect(403);
    await client().get(`/api/alunos/${aluno.id}/comunicados`).expect(403);
    await client().post(`/api/alunos/${aluno.id}/comunicados`).send({}).expect(403);
    assert.equal((await repo.list('Usuario')).length,2);
    await request(app).get('/api/professores').expect(200);
  }finally{await repo.close();}
});
it('professor cadastra, edita e exclui aluno sem acesso a bolsas ou valores; vínculos continuam protegidos',async()=>{
  const {repo,app,client}=await preparar();try{
    const aluno=(await client().post('/api/alunos').send(cadastro).expect(201)).body;
    assert.ok(!('bolsista'in aluno));
    await repo.update('Aluno',aluno.id,{bolsista:true,limiteAulasMensal:3});
    const editado=(await client().put(`/api/alunos/${aluno.id}`).send({...cadastro,nome:'Nome atualizado'}).expect(200)).body;
    assert.equal(editado.nome,'Nome atualizado');assert.ok(!('bolsista'in editado));
    assert.equal((await repo.get('Aluno',aluno.id))!.bolsista,true);
    const lista=(await client().get('/api/alunos').expect(200)).body;
    assert.ok(lista.every((a:Record<string,unknown>)=>!('bolsista'in a)&&!('limiteAulasMensal'in a)));
    await client().delete(`/api/alunos/${aluno.id}`).expect(204);
    const outro=(await client().post('/api/alunos').send({...cadastro,email:'outro@teste.invalid'}).expect(201)).body;
    await request(app).post('/api/mensalidades').send({alunoId:outro.id,competencia:today().slice(0,7),valorCentavos:15000,dataVencimento:today(),dataPagamento:null}).expect(201);
    await client().delete(`/api/alunos/${outro.id}`).expect(409);
    assert.equal((await repo.list('Mensalidade')).length,1);
  }finally{await repo.close();}
});
it('professor gera convite de aluno e atualiza a graduação e chamada com autoria preservada',async()=>{
  const {repo,app,client,id}=await preparar();try{
    const aluno=(await client().post('/api/alunos').send(cadastro).expect(201)).body;
    await client().post(`/api/auth/alunos/${aluno.id}/convite`).send({}).expect(201);
    const faixas=(await client().get('/api/graduacoes').expect(200)).body;
    const faixa=faixas.find((f:{nome:string})=>f.nome===aluno.faixa);
    await client().post(`/api/alunos/${aluno.id}/graduacao`).send({tipo:'ajuste',versao:0,faixaId:faixa.id,grauId:null,grauNumero:1,dataInicioFaixa:'2020-01-01',aulasAnteriores:0}).expect(200);
    assert.equal((await repo.list('EventoGraduacao'))[0].autorId,id);
    await client().get('/api/graduacoes/graduandos').expect(200);
    const aulaId=randomUUID();await repo.createAula({id:aulaId,titulo:'Treino',dataAula:today(),horaInicio:'12:00',horaFim:'13:00',professor:'Professor',origem:'extra',origemHorarioId:null,turmaId:null,turmaNome:null,situacao:'agendada',motivoCancelamento:null,canceladaEm:null,criadoEm:new Date().toISOString()},[]);
    await client().put(`/api/aulas/${aulaId}/chamada/${aluno.id}`).send({presente:true}).expect(201);
    assert.equal((await repo.list('PresencaAula'))[0].presente,true);
    await client().get('/api/aulas').expect(200);await client().get('/api/turmas').expect(200);
  }finally{await repo.close();}
});
it('desativar professor revoga sessão e convite; reativar exige novo login e não dá administração',async()=>{
  const {repo,app,client,id,cookie}=await preparar();try{
    await request(app).patch(`/api/professores/${id}/situacao`).send({ativo:false}).expect(200);
    await client().get('/api/alunos').expect(401);
    await http(app).post('/api/auth/entrar').set('X-Tatame-Request','1').send({email:'professor@teste.invalid',senha}).expect(401);
    await request(app).patch(`/api/professores/${id}/situacao`).send({ativo:true}).expect(200);
    await http(app).get('/api/alunos').set('Cookie',cookie).expect(401);
    const entrada=await http(app).post('/api/auth/entrar').set('X-Tatame-Request','1').send({email:'professor@teste.invalid',senha}).expect(200);
    assert.equal(entrada.body.usuario.perfil,'professor');
    const novo=await request(app).post('/api/professores').send({nome:'Segundo professor',email:'segundo@teste.invalid'}).expect(201);
    await request(app).patch(`/api/professores/${novo.body.professor.id}/situacao`).send({ativo:false}).expect(200);
    await http(app).post('/api/auth/ativar').set('X-Tatame-Request','1').send({token:novo.body.token,senha}).expect(400);
    await http(app).get('/api/professores').expect(401);
    assert.ok(COOKIE);
  }finally{await repo.close();}
});
