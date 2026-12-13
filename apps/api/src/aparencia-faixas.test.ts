import { it } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { SqliteRepository } from './repository.js';
import { createApp, request } from './test-auth-helper.js';
import { migrateSqlite, sqliteMigrations } from './database/sqlite/migrate.js';
import { aparenciaFaixa } from '@tatame/shared';

it('professor cadastra e edita faixa com detalhe sem depender do nome ou perder os vínculos', async () => {
  const repo=new SqliteRepository(':memory:');
  try {
    const app=createApp(repo);
    const input={nome:'Faixa personalizada',cor:'#123456',situacao:'ativo',limiteGraus:4,padraoVisual:'listra',corDetalhe:'#aBcDeF'};
    const criada=(await request(app).post('/api/graduacoes/faixas').send(input).expect(201)).body;
    assert.equal(criada.corDetalhe,'#ABCDEF');assert.equal(criada.padraoVisual,'listra');
    const aluno=(await request(app).post('/api/alunos').send({nome:'Aluno fictício',email:'visual@teste.invalid',telefone:'11900000000',dataNascimento:'2000-01-01',dataMatricula:'2020-01-01',situacao:'ativo',faixa:criada.nome,faixaId:criada.id}).expect(201)).body;
    const graus=await repo.list('GrauFaixa');
    const editada=(await request(app).put(`/api/graduacoes/faixas/${criada.id}`).send({...input,nome:'Nome alterado',padraoVisual:'blocos'}).expect(200)).body;
    const listado=(await request(app).get('/api/graduacoes').expect(200)).body.find((f:{id:string})=>f.id===criada.id);
    assert.equal(listado.padraoVisual,'blocos');assert.equal(listado.corDetalhe,'#ABCDEF');
    assert.ok(aparenciaFaixa(editada).fundo?.startsWith('repeating-linear-gradient'));
    assert.equal((await repo.get('Aluno',aluno.id))!.faixaId,criada.id);
    assert.equal((await repo.get('Aluno',aluno.id))!.faixa,'Nome alterado');
    assert.deepEqual(await repo.list('GrauFaixa'),graus);
    await request(app).put(`/api/graduacoes/faixas/${criada.id}`).send({...input,padraoVisual:'lisa'}).expect(200);
    assert.equal(aparenciaFaixa((await repo.get('FaixaGraduacao',criada.id))!).fundo,'#123456');
  } finally { await repo.close(); }
});

it('recusa desenho e cor inválidos; edição por cliente anterior preserva a aparência', async () => {
  const repo=new SqliteRepository(':memory:');
  try {
    const app=createApp(repo),base={nome:'Faixa visual',cor:'#123456',situacao:'ativo'};
    for (const extra of [{padraoVisual:'livre'},{padraoVisual:'listra'},{corDetalhe:'red'},{corDetalhe:'#12345;'},{padraoVisual:null}]) {
      await request(app).post('/api/graduacoes/faixas').send({...base,...extra}).expect(400);
    }
    const faixa=(await request(app).post('/api/graduacoes/faixas').send({...base,padraoVisual:'listra',corDetalhe:'#FFFFFF'}).expect(201)).body;
    const atualizada=(await request(app).put(`/api/graduacoes/faixas/${faixa.id}`).send({...base,nome:'Nome novo'}).expect(200)).body;
    assert.equal(atualizada.padraoVisual,'listra');assert.equal(atualizada.corDetalhe,'#FFFFFF');
    assert.equal((await request(app).post('/api/graduacoes/faixas').send({...base,nome:'Sem detalhe explícito'}).expect(201)).body.padraoVisual,null);
  } finally { await repo.close(); }
});

it('migração 26 preserva todos os campos anteriores e não muda o desenho das faixas existentes', () => {
  const db=new DatabaseSync(':memory:');
  try {
    migrateSqlite(db,undefined,sqliteMigrations.slice(0,25));
    const tabelas=db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name<>'_tatame_migrations' ORDER BY name").all().map(r=>String(r.name));
    const colunas=tabelas.map(t=>db.prepare(`PRAGMA table_info("${t}")`).all().map(c=>`"${c.name}"`).join(','));
    const snapshot=()=>tabelas.map((t,i)=>db.prepare(`SELECT ${colunas[i]} FROM "${t}" ORDER BY 1`).all());
    const antes=snapshot();
    assert.deepEqual(migrateSqlite(db,undefined,sqliteMigrations.slice(0,26)).applied,[26]);assert.deepEqual(snapshot(),antes);
    assert.equal(db.prepare('SELECT count(*) n FROM FaixaGraduacao WHERE padraoVisual IS NOT NULL OR corDetalhe IS NOT NULL').get()!.n,0);
    assert.throws(()=>db.exec("UPDATE FaixaGraduacao SET padraoVisual='invalido'"),/CHECK constraint/);
    assert.throws(()=>db.exec("UPDATE FaixaGraduacao SET corDetalhe='red'"),/CHECK constraint/);
    assert.deepEqual(migrateSqlite(db,undefined,sqliteMigrations.slice(0,26)).applied,[]);assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
  } finally { db.close(); }
});
