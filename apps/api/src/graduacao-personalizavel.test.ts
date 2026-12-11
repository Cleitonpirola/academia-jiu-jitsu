import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import supertest from 'supertest';
import { createApp, request } from './test-auth-helper.js';
import { SqliteRepository } from './repository.js';
import { contextoEvolucao, progressoGraduacao, idadeEm } from './modules/graduacoes/evolucao.js';
import { migrateSqlite, sqliteMigrations } from './database/sqlite/migrate.js';
import { tokenHash } from './modules/auth/password.js';
import type { CategoriaGraduacao, FaixaGraduacao, RegraGraduacao } from '@tatame/shared';

const categoriaInput={nome:'Mirim',idadeMinima:6,idadeMaxima:15,ordem:1,situacao:'ativo'};
const faixaInput={nome:'Mirim Faixa Branca',cor:'#F3F4F6',ordem:1,situacao:'ativo',limiteGraus:4};
const alunoInput={nome:'Aluno fictício',email:'aluno@teste.invalid',telefone:'11900000000',dataNascimento:'2016-12-10',dataMatricula:'2020-01-01',situacao:'ativo'};

describe('Categorias e regras de graduação personalizáveis',()=>{
  let repo:SqliteRepository,app:ReturnType<typeof createApp>;
  beforeEach(()=>{repo=new SqliteRepository(':memory:');app=createApp(repo);});
  afterEach(()=>repo.close());
  const criarCategoria=async(changes={})=>(await request(app).post('/api/graduacoes/categorias').send({...categoriaInput,...changes}).expect(201)).body as CategoriaGraduacao;
  const criarFaixa=async(categoriaId:string,changes={})=>(await request(app).post('/api/graduacoes/faixas').send({...faixaInput,categoriaId,...changes}).expect(201)).body as FaixaGraduacao;
  const regra=async(faixaId:string,body:object,status=200)=>request(app).put(`/api/graduacoes/faixas/${faixaId}/regra`).send(body).expect(status);
  const iniciar=async(f:FaixaGraduacao)=>{
    const aluno=(await request(app).post('/api/alunos').send({...alunoInput,faixa:f.nome,faixaId:f.id}).expect(201)).body;
    const zero=(await repo.list('GrauFaixa')).find(g=>g.faixaId===f.id&&g.numero===0)!;
    await request(app).post(`/api/alunos/${aluno.id}/graduacao`).send({tipo:'ajuste',versao:0,faixaId:f.id,grauId:zero.id,dataInicioFaixa:'2020-01-01',aulasAnteriores:120}).expect(200);
    return aluno;
  };

  it('cria, renomeia e exclui categoria vazia; valida nomes normalizados e intervalos',async()=>{
    const c=await criarCategoria();await criarCategoria({nome:'Adultos especiais',idadeMinima:18,idadeMaxima:null});
    await request(app).post('/api/graduacoes/categorias').send({...categoriaInput,nome:' MÍRIM '}).expect(409);
    for(const range of [{idadeMinima:20,idadeMaxima:10},{idadeMinima:-1},{idadeMaxima:151},{idadeMinima:2.5}])await request(app).post('/api/graduacoes/categorias').send({...categoriaInput,...range}).expect(400);
    await request(app).put(`/api/graduacoes/categorias/${c.id}`).send({...categoriaInput,nome:'Pequenos'}).expect(200);
    assert.equal((await repo.get('CategoriaGraduacao',c.id))!.nome,'Pequenos');await request(app).delete(`/api/graduacoes/categorias/${c.id}`).expect(204);
  });
  it('cria faixa com graus prontos e exclui faixa sem uso, protegendo a categoria enquanto vinculada',async()=>{
    const c=await criarCategoria(),f=await criarFaixa(c.id);
    assert.deepEqual((await repo.list('GrauFaixa')).filter(g=>g.faixaId===f.id).map(g=>g.numero),[0,1,2,3,4]);
    await request(app).delete(`/api/graduacoes/categorias/${c.id}`).expect(409);
    await request(app).delete(`/api/graduacoes/faixas/${f.id}`).expect(204);
    assert.equal((await repo.list('GrauFaixa')).filter(g=>g.faixaId===f.id).length,0);
    await request(app).delete(`/api/graduacoes/categorias/${c.id}`).expect(204);
  });
  it('ordena automaticamente novos cadastros no final e preserva posições existentes ao editar',async()=>{
    const anteriores=await repo.list('CategoriaGraduacao'),{ordem:_,...dadosCategoria}=categoriaInput;
    const c=(await request(app).post('/api/graduacoes/categorias').send(dadosCategoria).expect(201)).body;
    assert.equal(c.ordem,Math.max(...anteriores.map(c=>c.ordem))+1);
    const categoriaEditada=(await request(app).put(`/api/graduacoes/categorias/${c.id}`).send({...dadosCategoria,nome:'Categoria renomeada',ordem:0}).expect(200)).body;
    assert.equal(categoriaEditada.ordem,c.ordem);
    const {ordem:__,...dadosFaixa}=faixaInput;
    const fs=await Promise.all(['Faixa primeira','Faixa segunda'].map(nome=>request(app).post('/api/graduacoes/faixas').send({...dadosFaixa,nome,categoriaId:c.id}).expect(201)));
    assert.deepEqual(fs.map(r=>r.body.ordem).sort(),[1,2]);
    const f=fs[0].body;
    const editada=(await request(app).put(`/api/graduacoes/faixas/${f.id}`).send({...dadosFaixa,categoriaId:c.id,nome:'Faixa editada',ordem:0}).expect(200)).body;
    assert.equal(editada.ordem,f.ordem);
    const destino=anteriores.find(c=>c.nome==='Adulto')!,max=Math.max(...(await repo.list('FaixaGraduacao')).filter(f=>f.categoriaId===destino.id).map(f=>f.ordem));
    const movida=(await request(app).put(`/api/graduacoes/faixas/${f.id}`).send({...dadosFaixa,categoriaId:destino.id,nome:'Faixa movida'}).expect(200)).body;
    assert.equal(movida.ordem,max+1);
    for(const antiga of anteriores)assert.deepEqual(await repo.get('CategoriaGraduacao',antiga.id),antiga);
  });
  it('renomeia faixa em uso sem perder vínculos, contagem, graus ou snapshots históricos',async()=>{
    const c=await criarCategoria(),f=await criarFaixa(c.id),aluno=await iniciar(f);
    const eventos=await repo.list('EventoGraduacao'),estado=await repo.list('EstadoGraduacao');
    await request(app).put(`/api/graduacoes/faixas/${f.id}`).send({...faixaInput,categoriaId:c.id,nome:'Mirim Branca Inicial'}).expect(200);
    const salvo=(await repo.get('Aluno',aluno.id))!;
    assert.equal(salvo.faixa,'Mirim Branca Inicial');assert.equal(salvo.faixaId,f.id);assert.ok(salvo.grauId);
    assert.deepEqual(await repo.list('EventoGraduacao'),eventos);assert.deepEqual(await repo.list('EstadoGraduacao'),estado);
    await request(app).delete(`/api/graduacoes/faixas/${f.id}`).expect(409);
    // Mesmo depois de sair da faixa e renomeá-la outra vez, o histórico mantém a referência.
    const antiga=(await repo.list('FaixaGraduacao')).find(x=>x.nome==='Branca')!;
    await request(app).post(`/api/alunos/${aluno.id}/graduacao`).send({tipo:'ajuste',versao:1,faixaId:antiga.id,grauId:null,dataInicioFaixa:'2020-01-01',aulasAnteriores:0}).expect(200);
    await request(app).put(`/api/graduacoes/faixas/${f.id}`).send({...faixaInput,categoriaId:c.id,nome:'Faixa arquivada'}).expect(200);
    await request(app).delete(`/api/graduacoes/faixas/${f.id}`).expect(409);
    assert.equal((await repo.list('EventoGraduacao'))[0].faixaNovaId,f.id);
  });
  it('aplica a regra específica por idade, muda no aniversário e usa a geral nas lacunas',async()=>{
    const c=await criarCategoria(),f=await criarFaixa(c.id),a=await iniciar(f);
    await regra(f.id,{aulasPorGrau:30});
    await regra(f.id,{aulasPorGrau:10,idadeMinima:6,idadeMaxima:9});
    await regra(f.id,{aulasPorGrau:20,idadeMinima:10,idadeMaxima:12});
    const ctx=await contextoEvolucao(repo);
    assert.equal(progressoGraduacao(ctx,a.id,'2026-12-09').regra!.aulasPorGrau,10);
    assert.equal(progressoGraduacao(ctx,a.id,'2026-12-10').regra!.aulasPorGrau,20);
    assert.equal(progressoGraduacao(ctx,a.id,'2030-12-10').regra!.aulasPorGrau,30);
    assert.equal(progressoGraduacao(ctx,a.id,'2032-12-10').regra,null);
    assert.equal(idadeEm('2016-12-10','2026-12-09'),9);assert.equal(idadeEm('2016-12-10','2026-12-10'),10);
  });
  it('recusa sobreposição, idades fora da categoria e alteração que invalide regras',async()=>{
    const c=await criarCategoria(),f=await criarFaixa(c.id);
    const r=(await regra(f.id,{aulasPorGrau:10,idadeMinima:6,idadeMaxima:9})).body as RegraGraduacao;
    await regra(f.id,{aulasPorGrau:20,idadeMinima:9,idadeMaxima:12},409);
    await regra(f.id,{aulasPorGrau:20,idadeMinima:6,idadeMaxima:8},409);
    for(const range of [{idadeMinima:5,idadeMaxima:7},{idadeMinima:12,idadeMaxima:null},{idadeMinima:12,idadeMaxima:11},{idadeMaxima:10}])await regra(f.id,{aulasPorGrau:20,...range},400);
    await request(app).put(`/api/graduacoes/categorias/${c.id}`).send({...categoriaInput,idadeMinima:7}).expect(409);
    const c2=await criarCategoria({nome:'Outra',idadeMinima:12,idadeMaxima:17});
    await request(app).put(`/api/graduacoes/faixas/${f.id}`).send({...faixaInput,categoriaId:c2.id}).expect(409);
    await regra(f.id,{regraId:r.id,aulasPorGrau:15,idadeMinima:7,idadeMaxima:10});
    assert.equal((await repo.get('RegraGraduacao',r.id))!.idadeMinima,7);
  });
  it('excluir intervalo volta à regra geral sem alterar o histórico de promoções',async()=>{
    const c=await criarCategoria(),f=await criarFaixa(c.id),a=await iniciar(f);
    await regra(f.id,{aulasPorGrau:30});
    const r=(await regra(f.id,{aulasPorGrau:10,idadeMinima:6,idadeMaxima:15})).body;
    const ctx=await contextoEvolucao(repo),p=progressoGraduacao(ctx,a.id);
    await request(app).post(`/api/alunos/${a.id}/graduacao`).send({tipo:'grau',versao:p.estado!.versao,regraAssinatura:p.regraAssinatura}).expect(200);
    const eventos=await repo.list('EventoGraduacao');assert.ok(eventos.some(e=>e.regraSnapshot&&JSON.parse(e.regraSnapshot).idadeMinima===6));
    await request(app).delete(`/api/graduacoes/regras/${r.id}`).expect(204);
    assert.equal(progressoGraduacao(await contextoEvolucao(repo),a.id).regra!.aulasPorGrau,30);
    assert.deepEqual(await repo.list('EventoGraduacao'),eventos);
    await regra(f.id,{aulasPorGrau:null});assert.equal(progressoGraduacao(await contextoEvolucao(repo),a.id).metaGrau!.apto,false);
  });
  it('mudança da regra aplicável invalida a confirmação antiga e não promove automaticamente',async()=>{
    const c=await criarCategoria(),f=await criarFaixa(c.id),a=await iniciar(f);
    await regra(f.id,{aulasPorGrau:30});const p=progressoGraduacao(await contextoEvolucao(repo),a.id);
    await regra(f.id,{aulasPorGrau:10,idadeMinima:6,idadeMaxima:15});
    await request(app).post(`/api/alunos/${a.id}/graduacao`).send({tipo:'grau',versao:p.estado!.versao,regraAssinatura:p.regraAssinatura}).expect(409);
    assert.equal(progressoGraduacao(await contextoEvolucao(repo),a.id).grauAtual,0);
  });
  it('lista graduandos ativos e atualiza a aptidão e a contagem depois de registrar grau e faixa', async () => {
    const categoria = await criarCategoria();
    const faixa = await criarFaixa(categoria.id, { limiteGraus: 1 });
    const destino = await criarFaixa(categoria.id, { nome: 'Mirim Faixa Cinza' });
    const aluno = await iniciar(faixa);
    await regra(faixa.id, { aulasPorGrau: 30, proximaFaixaId: destino.id });
    const semInicio = (await request(app).post('/api/alunos').send({
      ...alunoInput, email: 'sem-inicio@teste.invalid', faixa: faixa.nome, faixaId: faixa.id,
    }).expect(201)).body;
    const trancado = (await request(app).post('/api/alunos').send({
      ...alunoInput, email: 'trancado@teste.invalid', faixa: faixa.nome, faixaId: faixa.id, situacao: 'inativo',
    }).expect(201)).body;

    const listar = async () => (await request(app).get('/api/graduacoes/graduandos').expect(200)).body;
    const inicial = await listar();
    assert.equal(inicial.length, 2);
    assert.ok(!inicial.some((row: { alunoId: string }) => row.alunoId === trancado.id));
    assert.deepEqual(inicial.find((row: { alunoId: string }) => row.alunoId === aluno.id), {
      alunoId: aluno.id, nome: aluno.nome, faixa: faixa.nome, grauAtual: 0, aulasNaFaixa: 120,
      aptoGrau: true, aptoFaixa: false, solicitacaoPendente: false,
    });
    assert.equal(inicial.find((row: { alunoId: string }) => row.alunoId === semInicio.id).aulasNaFaixa, null);

    const progredir = async (tipo: 'grau' | 'faixa') => {
      const progresso = progressoGraduacao(await contextoEvolucao(repo), aluno.id);
      await request(app).post(`/api/alunos/${aluno.id}/graduacao`)
        .send({ tipo, versao: progresso.estado!.versao, regraAssinatura: progresso.regraAssinatura }).expect(200);
      return (await listar()).find((row: { alunoId: string }) => row.alunoId === aluno.id);
    };
    const comGrau = await progredir('grau');
    assert.equal(comGrau.grauAtual, 1);
    assert.equal(comGrau.aptoGrau, false);
    assert.equal(comGrau.aptoFaixa, true);
    const promovido = await progredir('faixa');
    assert.equal(promovido.faixa, destino.nome);
    assert.equal(promovido.aulasNaFaixa, 0);
    assert.equal(promovido.aptoFaixa, false);
    assert.deepEqual((await repo.list('EventoGraduacao')).map(evento => evento.tipo), ['ajuste', 'grau', 'faixa']);
  });
  it('inativar categoria suspende critérios e novas escolhas; preserva o aluno e sua trajetória',async()=>{
    const c=await criarCategoria(),f=await criarFaixa(c.id),a=await iniciar(f);await regra(f.id,{aulasPorGrau:30});
    await request(app).put(`/api/graduacoes/categorias/${c.id}`).send({...categoriaInput,situacao:'inativo'}).expect(200);
    assert.equal(progressoGraduacao(await contextoEvolucao(repo),a.id).regra,null);
    await regra(f.id,{aulasPorGrau:30},409);
    await request(app).post('/api/alunos').send({...alunoInput,email:'outro@teste.invalid',faixa:f.nome,faixaId:f.id}).expect(409);
    await request(app).post('/api/graduacoes/faixas').send({...faixaInput,nome:'Outra faixa',categoriaId:c.id}).expect(409);
    assert.equal((await repo.get('Aluno',a.id))!.faixaId,f.id);
  });
  it('preta renomeada preserva seis graus, aceita ajuste manual e impede redução destrutiva',async()=>{
    const preta=(await repo.list('FaixaGraduacao')).find(f=>f.nome==='Adulto Faixa Preta')!;
    await request(app).put(`/api/graduacoes/faixas/${preta.id}`).send({nome:'Preta equipe',cor:preta.cor,ordem:preta.ordem,situacao:'ativo'}).expect(200);
    await regra(preta.id,{aulasPorGrau:100});
    const a=(await request(app).post('/api/alunos').send({...alunoInput,faixa:'Preta equipe',faixaId:preta.id}).expect(201)).body;
    await request(app).post(`/api/alunos/${a.id}/graduacao`).send({tipo:'ajuste',versao:0,faixaId:preta.id,grauId:null,grauNumero:6,dataInicioFaixa:'2020-01-01',aulasAnteriores:0}).expect(200);
    assert.equal(progressoGraduacao(await contextoEvolucao(repo),a.id).grauAtual,6);
    await request(app).put(`/api/graduacoes/faixas/${preta.id}`).send({nome:'Preta equipe',cor:preta.cor,ordem:preta.ordem,situacao:'ativo',limiteGraus:4}).expect(409);
  });
  it('operações concorrentes de intervalos sobrepostos não gravam duas regras',async()=>{
    const c=await criarCategoria(),f=await criarFaixa(c.id);
    const results=await Promise.all([regra(f.id,{aulasPorGrau:10,idadeMinima:6,idadeMaxima:10},200),request(app).put(`/api/graduacoes/faixas/${f.id}/regra`).send({aulasPorGrau:20,idadeMinima:9,idadeMaxima:15})]);
    assert.equal(results[1].status,409);assert.equal((await repo.list('RegraGraduacao')).filter(r=>r.faixaId===f.id).length,1);
  });
  it('falha na exclusão reverte também a remoção dos graus',async()=>{
    const c=await criarCategoria(),f=await criarFaixa(c.id),graus=await repo.list('GrauFaixa');
    repo.db.exec("CREATE TRIGGER FalhaExcluirFaixa BEFORE DELETE ON FaixaGraduacao BEGIN SELECT RAISE(ABORT,'Falha de teste'); END;");
    await assert.rejects(repo.saveCatalogoGraduacao({tipo:'excluir',tabela:'FaixaGraduacao',id:f.id}),/Falha de teste/);
    assert.deepEqual(await repo.list('GrauFaixa'),graus);assert.ok(await repo.get('FaixaGraduacao',f.id));
  });
  it('aluno lê catálogo, mas não cria, edita nem exclui categorias, faixas ou regras',async()=>{
    const c=await criarCategoria(),f=await criarFaixa(c.id),a=await iniciar(f),uid=randomUUID(),token='p'.repeat(43),now=new Date().toISOString();
    await repo.insert('Usuario',{id:uid,alunoId:a.id,nome:a.nome,email:a.email,perfil:'aluno',senhaHash:'fixture',conviteHash:null,conviteExpiraEm:null,criadoEm:now});
    await repo.insert('Sessao',{id:randomUUID(),usuarioId:uid,tokenHash:tokenHash(token),credencialHash:tokenHash('fixture'),expiraEm:'2099-01-01',criadoEm:now});
    const auth={Cookie:'tatame_sessao='+token,'X-Tatame-Request':'1'};
    await supertest(app).get('/api/graduacoes/categorias').set(auth).expect(200);
    await supertest(app).get('/api/graduacoes/graduandos').set(auth).expect(403);
    await supertest(app).get('/api/graduacoes/graduandos').expect(401);
    await supertest(app).post('/api/graduacoes/categorias').set(auth).send(categoriaInput).expect(403);
    await supertest(app).put(`/api/graduacoes/faixas/${f.id}`).set(auth).send(faixaInput).expect(403);
    await supertest(app).delete(`/api/graduacoes/categorias/${c.id}`).set(auth).expect(403);
    await supertest(app).delete(`/api/graduacoes/regras/${randomUUID()}`).set(auth).expect(403);
    await supertest(app).get('/api/graduacoes/categorias').expect(401);
  });
});

it('migração 25 preserva regras e snapshots antigos, vincula faixas e pode ser reaplicada sem alteração',()=>{
  const db=new DatabaseSync(':memory:');
  try{
    migrateSqlite(db,undefined,sqliteMigrations.slice(0,24));
    const faixa=db.prepare('SELECT id FROM FaixaGraduacao WHERE nome=?').get('Adulto Faixa Branca')!,id=randomUUID();
    db.prepare('INSERT INTO RegraGraduacao VALUES (?,?,?,?,?,?,?,?)').run(id,faixa.id!,30,null,4,0,null,'2026-01-01');
    const preta=db.prepare('SELECT id FROM FaixaGraduacao WHERE nome=?').get('Adulto Faixa Preta')!;
    db.prepare('INSERT INTO RegraGraduacao VALUES (?,?,?,?,?,?,?,?)').run(randomUUID(),preta.id!,50,null,9,0,null,'2026-01-01');
    const alunoId=randomUUID(),autorId=randomUUID(),eventoId=randomUUID(),snapshot='{"aulasPorGrau":30,"idadeNaEpoca":8}';
    db.prepare('INSERT INTO Usuario(id,nome,email,perfil,criadoEm) VALUES (?,?,?,?,?)').run(autorId,'Mestre fictício','mestre@teste.invalid','admin','2026-01-01');
    db.prepare('INSERT INTO Aluno(id,nome,telefone,email,dataNascimento,faixa,faixaId,dataMatricula,situacao,criadoEm) VALUES (?,?,?,?,?,?,?,?,?,?)').run(alunoId,'Aluno preservado','11900000000','preservado@teste.invalid','2000-01-01','Adulto Faixa Branca',faixa.id!,'2020-01-01','ativo','2026-01-01');
    db.prepare('INSERT INTO EventoGraduacao(id,alunoId,tipo,faixaAnterior,faixaNova,grauAnterior,grauNovo,aulasConsideradas,motivo,autorId,versaoEstado,regraSnapshot,criadoEm) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)').run(eventoId,alunoId,'grau','Adulto Faixa Branca','Adulto Faixa Branca',0,1,30,'Registro preservado',autorId,1,snapshot,'2026-01-01');
    const alunos=db.prepare('SELECT * FROM Aluno').all();
    const faixas=db.prepare('SELECT id,nome,cor,ordem FROM FaixaGraduacao ORDER BY id').all();
    assert.deepEqual(migrateSqlite(db,undefined,sqliteMigrations.slice(0,25)).applied,[25]);
    assert.deepEqual(db.prepare('SELECT id,nome,cor,ordem FROM FaixaGraduacao ORDER BY id').all(),faixas);
    const regra=db.prepare('SELECT * FROM RegraGraduacao WHERE id=?').get(id)!;assert.equal(regra.aulasPorGrau,30);assert.equal(regra.idadeMinima,null);
    assert.deepEqual(db.prepare('SELECT * FROM Aluno').all(),alunos);
    const evento=db.prepare('SELECT * FROM EventoGraduacao WHERE id=?').get(eventoId)!;
    assert.equal(evento.regraSnapshot,snapshot);assert.equal(evento.faixaNovaId,faixa.id);
    assert.equal(db.prepare('SELECT limiteGraus FROM FaixaGraduacao WHERE id=?').get(preta.id!)!.limiteGraus,9);
    assert.equal(db.prepare('SELECT count(*) n FROM CategoriaGraduacao').get()!.n,3);
    assert.equal(db.prepare('SELECT count(*) n FROM FaixaGraduacao WHERE categoriaId IS NOT NULL').get()!.n,20);
    assert.throws(()=>db.prepare('UPDATE RegraGraduacao SET idadeMaxima=10 WHERE id=?').run(id),/CHECK constraint/);
    assert.deepEqual(migrateSqlite(db,undefined,sqliteMigrations.slice(0,25)).applied,[]);assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
  }finally{db.close();}
});
