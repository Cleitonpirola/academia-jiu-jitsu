import { afterEach, beforeEach, it } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import supertest from 'supertest';
import type { Aluno, EventoMatricula, ResumoMatriculas } from '@tatame/shared';
import { createApp, request } from './test-auth-helper.js';
import { SqliteRepository } from './repository.js';
import { today } from './domain.js';
import { planejarEventoMatricula, resumirMatriculas } from './modules/matriculas/service.js';
import { migrateSqlite, sqliteMigrations } from './database/sqlite/migrate.js';
import { COOKIE } from './modules/auth/routes.js';
import { tokenHash } from './modules/auth/password.js';

const cadastro = (dados: Partial<Aluno> = {}): Aluno => ({
  id: randomUUID(), nome: 'Aluno de teste', telefone: '19999999999', email: `${randomUUID()}@example.invalid`,
  dataNascimento: '2000-01-01', faixa: 'Branca', dataMatricula: '2026-01-10', situacao: 'ativo', criadoEm: '2026-06-01T12:00:00.000Z', ...dados,
});
const evento = (id: string, data: string, tipo: EventoMatricula['tipo'] = 'trancamento'): EventoMatricula => ({
  id: randomUUID(), alunoId: id, referenciaAluno: id, dataEvento: data, tipo, criadoEm: `${data}T12:00:00.000Z`,
});
let repo: SqliteRepository, app: ReturnType<typeof createApp>;
beforeEach(() => { repo = new SqliteRepository(':memory:'); app = createApp(repo); });
afterEach(() => repo.close());

it('conta entradas pela matrícula, inclusive alunos trancados, e preenche os 12 meses', () => {
  const alunos = [cadastro(), cadastro({ dataMatricula: '2026-02-10', situacao: 'inativo' }), cadastro({ dataMatricula: '2025-12-31' }), cadastro({ dataMatricula: '2027-01-01' }), cadastro({ dataMatricula: '2026-02-30' })];
  const resumo = resumirMatriculas(2026, alunos, [], '2026-12-05');
  assert.equal(resumo.meses.length, 12);
  assert.deepEqual(resumo.meses.slice(0, 2).map(mes => mes.entradas), [1, 1]);
  assert.equal(resumo.meses[5].entradas, 0); // criadoEm não é matrícula.
  assert.deepEqual(resumo.totais, { entradas: 2, trancamentos: 0, reativacoes: 0 });
  assert.equal(resumo.trancadasAtualmente, 1);
  assert.equal(resumo.trancadasSemData, 1);
});

it('separa retornos e conta alunos distintos por mês e por ano, preservando outros anos', () => {
  const aluno = cadastro({ situacao: 'inativo' }), antigo = cadastro({ situacao: 'inativo' });
  const eventos = [evento(aluno.id, '2026-01-12'), evento(aluno.id, '2026-01-20'), evento(aluno.id, '2026-02-10', 'reativacao'), evento(aluno.id, '2026-03-10'), evento(antigo.id, '2025-12-20'), evento(aluno.id, '2027-01-10')];
  const resumo = resumirMatriculas(2026, [aluno, antigo], eventos, '2026-12-05');
  assert.equal(resumo.totais.trancamentos, 1);
  assert.equal(resumo.totais.reativacoes, 1);
  assert.equal(resumo.meses.reduce((s, m) => s + m.trancamentos, 0), 2);
  assert.equal(resumo.meses[1].reativacoes, 1);
  assert.equal(resumo.trancadasSemData, 0); // antigo tem data conhecida de outro ano.
  assert.equal(resumirMatriculas(2025, [aluno, antigo], eventos, '2026-12-05').totais.trancamentos, 1);
});

it('não usa eventos futuros ou inválidos para preencher a lacuna histórica', () => {
  const aluno = cadastro({ situacao: 'inativo' });
  const resumo = resumirMatriculas(2026, [aluno], [evento(aluno.id, '2026-12-06'), evento(aluno.id, '2026-02-30')], '2026-12-05');
  assert.equal(resumo.totais.trancamentos, 0);
  assert.equal(resumo.trancadasSemData, 1);
});

it('registra a data de São Paulo na virada UTC e não trata edição como transição', () => {
  const aluno = cadastro({ situacao: 'inativo' });
  assert.equal(planejarEventoMatricula({ situacao: 'ativo' }, aluno, '2026-12-06T01:00:00.000Z')?.dataEvento, '2026-12-05');
  assert.equal(planejarEventoMatricula(aluno, aluno, '2026-12-06T01:00:00.000Z'), null);
  assert.equal(planejarEventoMatricula(null, { ...aluno, situacao: 'ativo' }, '2026-12-06T01:00:00.000Z'), null);
});

it('salvar trancamento e retorno gera histórico atômico; reenvios e edições não duplicam', async () => {
  const aluno = await repo.saveCadastroAluno(cadastro(), true);
  const input = { nome: aluno.nome, telefone: aluno.telefone, email: aluno.email, dataNascimento: aluno.dataNascimento, dataMatricula: aluno.dataMatricula, faixa: aluno.faixa, situacao: 'inativo' };
  await Promise.all([request(app).put(`/api/alunos/${aluno.id}`).send(input).expect(200), request(app).put(`/api/alunos/${aluno.id}`).send(input).expect(200)]);
  await request(app).put(`/api/alunos/${aluno.id}`).send({ ...input, nome: 'Nome alterado' }).expect(200);
  let eventos = await repo.list('EventoMatricula');
  assert.equal(eventos.length, 1);
  assert.equal(eventos[0].tipo, 'trancamento');
  assert.equal(eventos[0].dataEvento, today());
  await request(app).put(`/api/alunos/${aluno.id}`).send({ ...input, situacao: 'ativo' }).expect(200);
  eventos = await repo.list('EventoMatricula');
  assert.deepEqual(eventos.map(e => e.tipo), ['trancamento', 'reativacao']);
  const resumo: ResumoMatriculas = (await request(app).get(`/api/matriculas/relatorio?ano=${today().slice(0, 4)}`).expect(200)).body;
  assert.equal(resumo.totais.trancamentos, 1);
  assert.equal(resumo.totais.reativacoes, 1);
  assert.equal(resumo.trancadasAtualmente, 0);
});

it('cadastrar já trancado registra a data atual, sem usar matrícula como data do trancamento', async () => {
  const aluno = await repo.saveCadastroAluno(cadastro({ situacao: 'inativo', dataMatricula: '2020-01-01' }), true);
  const [registro] = await repo.list('EventoMatricula');
  assert.equal(registro.alunoId, aluno.id);
  assert.equal(registro.dataEvento, today());
  assert.notEqual(registro.dataEvento, aluno.dataMatricula);
});

it('registra também o cadastro trancado de menor com responsável, sem duplicar nas alterações de acesso', async () => {
  const aluno = cadastro({ situacao: 'inativo', dataNascimento: '2016-01-01', possuiCelular: false });
  const input = { possuiCelular: false, responsavel: { nome: 'Responsável teste', email: 'responsavel@example.invalid', telefone: '19999999999', parentesco: 'Mãe' } };
  const acao = { tipo: 'vincular' as const, alunoId: aluno.id, autorId: '00000000-0000-4000-8000-000000000001', timestamp: '2026-12-06T01:00:00.000Z', novoAluno: aluno, input };
  // O autor é o administrador real da fixture.
  acao.autorId = (await repo.list('Usuario')).find(u => u.perfil === 'admin')!.id;
  await repo.saveFamilia(acao);
  await repo.saveFamilia({ ...acao, novoAluno: undefined });
  const eventos = await repo.list('EventoMatricula');
  assert.equal(eventos.length, 1);
  assert.equal(eventos[0].dataEvento, '2026-12-05');
});

it('falha ao gravar evento desfaz a mudança de situação e a criação do cadastro', async () => {
  const aluno = await repo.saveCadastroAluno(cadastro(), true);
  repo.db.exec("CREATE TRIGGER falhar_evento BEFORE INSERT ON EventoMatricula BEGIN SELECT RAISE(ABORT, 'falha de teste'); END");
  await assert.rejects(repo.saveCadastroAluno({ ...aluno, situacao: 'inativo' }, false), /falha de teste/);
  assert.equal((await repo.get('Aluno', aluno.id))?.situacao, 'ativo');
  const novo = cadastro({ situacao: 'inativo' });
  await assert.rejects(repo.saveCadastroAluno(novo, true), /falha de teste/);
  assert.equal(await repo.get('Aluno', novo.id), null);
  assert.equal((await repo.list('EventoMatricula')).length, 0);
});

it('relatório valida o ano, usa padrão atual e só entrega agregados aos administradores', async () => {
  await repo.saveCadastroAluno(cadastro({ nome: 'Nome sigiloso', email: 'sigiloso@example.invalid' }), true);
  const resposta = await request(app).get('/api/matriculas/relatorio').expect(200);
  assert.equal(resposta.body.ano, Number(today().slice(0, 4)));
  assert.ok(!JSON.stringify(resposta.body).includes('sigiloso'));
  for (const query of ['ano=abc', 'ano=2026.5', 'ano=1899', 'ano=10000', 'ano=2026&extra=1', 'ano=2026&ano=2025']) await request(app).get(`/api/matriculas/relatorio?${query}`).expect(400);
  await supertest(app).get('/api/matriculas/relatorio').expect(401);
  const aluno = await repo.saveCadastroAluno(cadastro(), true);
  for (const perfil of ['aluno', 'responsavel'] as const) {
    const usuarioId = randomUUID(), token = randomUUID().replaceAll('-', '') + 't'.repeat(11);
    await repo.insert('Usuario', { id: usuarioId, nome: 'Visitante', email: `${usuarioId}@example.invalid`, perfil, alunoId: perfil === 'aluno' ? aluno.id : null, senhaHash: 'fixture', conviteHash: null, conviteExpiraEm: null, criadoEm: new Date().toISOString() });
    await repo.insert('Sessao', { id: randomUUID(), usuarioId, tokenHash: tokenHash(token), credencialHash: tokenHash('fixture'), criadoEm: new Date().toISOString(), expiraEm: '2099-01-01T00:00:00.000Z' });
    if (perfil === 'responsavel') {
      await repo.update('Aluno', aluno.id, { dataNascimento: '2016-01-01', acessoPrincipal: 'responsavel', possuiCelular: false });
      await repo.insert('ResponsavelAluno', { id: randomUUID(), alunoId: aluno.id, usuarioId, telefone: '19999999999', parentesco: 'Mãe', tipoVinculo: 'responsavel', criadoEm: new Date().toISOString(), atualizadoEm: new Date().toISOString() });
    }
    await supertest(app).get('/api/matriculas/relatorio').set('Cookie', `${COOKIE}=${token}`).expect(403);
  }
});

it('migração preserva os inativos antigos sem inventar eventos ou datas', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec('PRAGMA foreign_keys=ON');
    migrateSqlite(db, undefined, sqliteMigrations.slice(0, 23));
    const id = randomUUID();
    db.prepare('INSERT INTO Aluno (id,nome,telefone,email,dataNascimento,faixa,dataMatricula,situacao,criadoEm) VALUES (?,?,?,?,?,?,?,?,?)').run(id, 'Legado', '19999999999', 'legado@example.invalid', '2000-01-01', 'Branca', '2020-01-01', 'inativo', '2020-01-01T12:00:00Z');
    const antes = db.prepare('SELECT * FROM Aluno').all();
    assert.deepEqual(migrateSqlite(db,undefined,sqliteMigrations.slice(0,24)).applied, [24]);
    assert.deepEqual(db.prepare('SELECT * FROM Aluno').all(), antes);
    assert.equal(db.prepare('SELECT COUNT(*) AS total FROM EventoMatricula').get()?.total, 0);
    assert.deepEqual(migrateSqlite(db,undefined,sqliteMigrations.slice(0,24)).applied, []);
    assert.equal(db.prepare('PRAGMA index_list(EventoMatricula)').all().length, 3);
  } finally { db.close(); }
});

it('histórico de trancamentos preserva referência e contagem após exclusão permitida', async () => {
  const aluno = await repo.saveCadastroAluno(cadastro({ situacao: 'inativo' }), true);
  await request(app).delete(`/api/alunos/${aluno.id}`).expect(204);
  const [registro] = await repo.list('EventoMatricula');
  assert.equal(registro.alunoId, null);
  assert.equal(registro.referenciaAluno, aluno.id);
  assert.equal((await repo.resumoMatriculas(Number(today().slice(0, 4)), today())).totais.trancamentos, 1);
  assert.deepEqual(repo.db.prepare('PRAGMA foreign_key_check').all(), []);
});
