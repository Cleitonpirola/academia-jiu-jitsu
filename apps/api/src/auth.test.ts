import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createApp } from './app.js';
import { SqliteRepository } from './repository.js';
import { dateAt, monthAt, today } from './domain.js';
import { ADMIN_INICIAL_ID, COOKIE } from './modules/auth/routes.js';
import { hashPassword, tokenHash, verifyPassword } from './modules/auth/password.js';
import type { Aluno, Aula, MensalidadeInput } from '@tatame/shared';

const password = 'frase ficticia para testes';
const encoded = await hashPassword(password);
const adminToken = 'a'.repeat(43), alunoToken = 'b'.repeat(43);
const write = (app: ReturnType<typeof createApp>) => request(app).post('/api/auth/entrar').set('X-Tatame-Request', '1');

describe('Login, autorização e portal do aluno', () => {
  let repo: SqliteRepository; let app: ReturnType<typeof createApp>; let aluno: Aluno; let outro: Aluno; let aulas: Aula[]; let usuarioId: string;
  const student = (nome: string): Aluno => ({ id: randomUUID(), nome, telefone: '11999991234', email: nome.toLowerCase() + '@teste.invalid', dataNascimento: '2000-01-01', dataMatricula: '2020-01-01', faixa: 'Branca', situacao: 'ativo', criadoEm: new Date().toISOString() });
  const authenticated = (token: string) => {
    const client = request(app);
    return {
      get: (path: string) => client.get(path).set('Cookie', `${COOKIE}=${token}`),
      put: (path: string) => client.put(path).set('Cookie', `${COOKIE}=${token}`).set('X-Tatame-Request', '1').set('Content-Type', 'application/json'),
      post: (path: string) => client.post(path).set('Cookie', `${COOKIE}=${token}`).set('X-Tatame-Request', '1'),
      patch: (path: string) => client.patch(path).set('Cookie', `${COOKIE}=${token}`).set('X-Tatame-Request', '1'),
      delete: (path: string) => client.delete(path).set('Cookie', `${COOKIE}=${token}`).set('X-Tatame-Request', '1'),
    };
  };
  const cobrar = async (fields: Partial<MensalidadeInput> = {}) => {
    const response = await authenticated(adminToken).post('/api/mensalidades').send({ alunoId: aluno.id, competencia: '2025-11', valorCentavos: 18000, dataVencimento: '2025-11-10', dataPagamento: null, ...fields }).expect(201);
    return response.body;
  };
  beforeEach(async () => {
    repo = new SqliteRepository(':memory:'); app = createApp(repo, { apiKey: '', analyticsUrl: 'http://127.0.0.1:1' });
    aluno = student('Ana'); outro = student('Bruno'); usuarioId = randomUUID();
    await repo.insert('Aluno', aluno); await repo.insert('Aluno', outro);
    for (const user of [{ id: ADMIN_INICIAL_ID, nome: 'Admin', email: 'admin@teste.invalid', perfil: 'admin' as const, alunoId: null }, { id: usuarioId, nome: aluno.nome, email: aluno.email, perfil: 'aluno' as const, alunoId: aluno.id }]) {
      await repo.insert('Usuario', { ...user, senhaHash: encoded, conviteHash: null, conviteExpiraEm: null, criadoEm: new Date().toISOString() });
    }
    for (const [token, id] of [[adminToken, ADMIN_INICIAL_ID], [alunoToken, usuarioId]]) await repo.insert('Sessao', { id: randomUUID(), usuarioId: id, tokenHash: tokenHash(token), credencialHash: tokenHash(encoded), criadoEm: new Date().toISOString(), expiraEm: '2099-01-01T00:00:00.000Z' });
    aulas = ['12:00', '15:00'].map((horaInicio, index) => ({ id: randomUUID(), titulo: 'Treino ' + index, dataAula: today(), horaInicio, horaFim: index ? '16:00' : '13:00', professor: 'Mestre', origem: 'extra', origemHorarioId: null, turmaId: null, turmaNome: null, situacao: 'agendada', motivoCancelamento: null, canceladaEm: null, criadoEm: new Date().toISOString() }));
    for (const aula of aulas) await repo.createAula(aula, []);
  });
  afterEach(async () => { await repo.close(); });

  it('confirmados oferecem referência de foto autenticada, sem incorporar a imagem ao portal', async () => {
    const bytes = readFileSync(new URL('./fixtures/avatar-teste.jpg', import.meta.url));
    const imagem = 'data:image/jpeg;base64,' + bytes.toString('base64');
    await repo.saveFotoPerfil({ id: outro.id, alunoId: outro.id, usuarioId: null, imagem, atualizadoEm: new Date().toISOString() });
    await repo.saveCheckin(aulas[0].id, outro.id, new Date().toISOString());
    const portal = (await authenticated(alunoToken).get('/api/portal').expect(200)).body;
    const [participante] = portal.aulas.find((a: Aula) => a.id === aulas[0].id).participantes;
    assert.deepEqual(Object.keys(participante).sort(), ['fotoUrl', 'nome']);
    assert.equal(participante.fotoUrl, `/api/equipe/alunos/${outro.id}/foto`);
    assert(!JSON.stringify(portal).includes(imagem));
    await request(app).get(participante.fotoUrl).expect(401);
    for (const token of [alunoToken, adminToken]) {
      const foto = await authenticated(token).get(participante.fotoUrl).expect('Content-Type', /image\/jpeg/).expect('Cache-Control', 'private, no-store').expect(200);
      assert.deepEqual(foto.body, bytes);
    }
    await repo.remove('FotoPerfil', outro.id);
    await authenticated(alunoToken).get(participante.fotoUrl).expect(404);
    const atualizado = (await authenticated(alunoToken).get('/api/portal').expect(200)).body;
    assert.equal(atualizado.aulas.find((a: Aula) => a.id === aulas[0].id).participantes.length, 1);
  });

  it('mostra os nomes dos confirmados ao aluno sem expor registros ou dados de outras contas', async () => {
    await repo.saveCheckin(aulas[0].id,outro.id,new Date().toISOString());
    const portal=(await authenticated(alunoToken).get('/api/portal').expect(200)).body;
    const treino=portal.aulas.find((a:Aula)=>a.id===aulas[0].id);
    assert.deepEqual(treino.participantes,[{nome:outro.nome,fotoUrl:`/api/equipe/alunos/${outro.id}/foto`}]);
    assert.equal(treino.checkin,null);assert.equal(treino.presenca,null);
    assert(!JSON.stringify(portal,(key,value)=>key==='fotoUrl'?undefined:value).includes(outro.id));assert(!JSON.stringify(portal).includes(outro.email));
    await request(app).get('/api/portal').expect(401);
  });
  it('fazer e cancelar check-in atualiza os confirmados sem retirar os demais participantes', async () => {
    await repo.saveCheckin(aulas[0].id,outro.id,new Date().toISOString());
    const checkin=(await authenticated(alunoToken).put(`/api/portal/aulas/${aulas[0].id}/checkin`).send({}).expect(200)).body;
    const lista=async()=>((await authenticated(alunoToken).get('/api/portal').expect(200)).body.aulas.find((a:Aula)=>a.id===aulas[0].id).participantes);
    assert.deepEqual(await lista(),[{nome:aluno.nome,fotoUrl:`/api/equipe/alunos/${aluno.id}/foto`},{nome:outro.nome,fotoUrl:`/api/equipe/alunos/${outro.id}/foto`}]);
    await authenticated(alunoToken).delete(`/api/portal/aulas/${aulas[0].id}/checkin/${checkin.id}`).expect(204);
    assert.deepEqual(await lista(),[{nome:outro.nome,fotoUrl:`/api/equipe/alunos/${outro.id}/foto`}]);
  });
  it('separa horários e não inclui só previstos, ausências ou check-in duplicado da mesma pessoa',async()=>{
    await repo.insert('AulaAlunoPrevisto',{id:randomUUID(),aulaId:aulas[1].id,alunoId:outro.id,nome:outro.nome});
    await repo.saveCheckin(aulas[0].id,outro.id,new Date().toISOString());
    await repo.saveCheckin(aulas[0].id,aluno.id,new Date().toISOString());
    await repo.savePresencaAula(aulas[0].id,aluno.id,true,new Date().toISOString());
    await repo.savePresencaAula(aulas[0].id,outro.id,false,new Date().toISOString());
    const portal=(await authenticated(alunoToken).get('/api/portal').expect(200)).body;
    assert.deepEqual(portal.aulas.find((a:Aula)=>a.id===aulas[0].id).participantes,[{nome:aluno.nome,fotoUrl:`/api/equipe/alunos/${aluno.id}/foto`}]);
    assert.deepEqual(portal.aulas.find((a:Aula)=>a.id===aulas[1].id).participantes,[]);
  });
  it('não compartilha lista de participantes de aulas passadas ou canceladas pelo portal',async()=>{
    for(const a of aulas)await repo.saveCheckin(a.id,outro.id,new Date().toISOString());
    await repo.update('Aula',aulas[0].id,{dataAula:'2021-01-01'});
    await repo.cancelAula(aulas[1].id,'Treino cancelado',new Date().toISOString());
    const portal=(await authenticated(alunoToken).get('/api/portal').expect(200)).body;
    assert(portal.aulas.every((a:{participantes:unknown[]})=>a.participantes.length===0));
  });

  it('pausa mensalidades em aberto do bolsista e conserva os pagamentos e o direito de fazer check-in', async () => {
    const mes = monthAt(-1);
    const aberta = { alunoId: aluno.id, competencia: mes, valorCentavos: 9000, dataVencimento: dateAt(-1, 10), dataPagamento: null };
    const pendente = (await authenticated(adminToken).post('/api/mensalidades').send(aberta).expect(201)).body;
    const paga = (await authenticated(adminToken).post('/api/mensalidades').send({ ...aberta,
      competencia: monthAt(-2), valorCentavos: 6500, dataVencimento: dateAt(-2, 10), dataPagamento: dateAt(-1, 2),
    }).expect(201)).body;
    assert.equal((await authenticated(alunoToken).get('/api/portal').expect(200)).body.bloqueado, true);
    const { id, criadoEm, ...cadastro } = aluno;
    await authenticated(adminToken).put('/api/alunos/' + id).send({ ...cadastro, bolsista: true }).expect(200);
    await authenticated(adminToken).put('/api/alunos/' + id).send({ ...cadastro, telefone: '11999990001' }).expect(200);
    assert.equal((await repo.get('Aluno', id))?.bolsista, true);
    await authenticated(adminToken).post('/api/mensalidades').send({ ...aberta, competencia: monthAt(0) }).expect(409);
    await authenticated(adminToken).patch(`/api/mensalidades/${pendente.id}/pagamento`).send({ dataPagamento: today() }).expect(409);
    await authenticated(adminToken).get('/api/mensalidades?status=atrasado').expect(200, []);
    const pausadas = (await authenticated(adminToken).get('/api/mensalidades?status=pausada').expect(200)).body;
    assert.equal(pausadas[0].id, pendente.id);
    const financeiro = (await authenticated(adminToken).get('/api/dashboard?mes=' + mes).expect(200)).body;
    assert.equal(financeiro.bolsistasAtivos, 1);
    assert.equal(financeiro.atrasadas, 0);
    assert.equal(financeiro.pendenteCentavos, 0);
    assert.equal(financeiro.receita.find((item: {mes:string}) => item.mes === mes).previstoCentavos, 0);
    assert.equal(financeiro.recebidoCentavos, 6500);
    const portal = (await authenticated(alunoToken).get('/api/portal').expect(200)).body;
    assert.equal(portal.bloqueado, false);
    assert.deepEqual(portal.mensalidades.map((item: {id:string}) => item.id), [paga.id]);
    await authenticated(alunoToken).put(`/api/portal/aulas/${aulas[0].id}/checkin`).send({}).expect(200);
    assert.deepEqual(await repo.get('Mensalidade', pendente.id), pendente);
    await authenticated(adminToken).put('/api/alunos/' + id).send({ ...cadastro, bolsista: false }).expect(200);
    assert.equal((await authenticated(alunoToken).get('/api/portal').expect(200)).body.bloqueado, true);
    assert.equal((await authenticated(adminToken).get('/api/dashboard?mes=' + mes).expect(200)).body.atrasadas, 1);
  });

  it('permite check-in em horário extra publicado sem mudar a grade semanal', async () => {
    const turma = (await authenticated(adminToken).post('/api/turmas').send({
      nome: 'Equipe Tatame', professor: 'Mestre', situacao: 'ativo', alunoIds: [],
      horarios: [{ diaSemana: 1, horaInicio: '18:00', horaFim: '19:00' }],
    }).expect(201)).body;
    const grade = await repo.list('HorarioTurma');
    const data = today();
    const amanha = new Date(new Date(data + 'T12:00:00Z').getTime() + 86_400_000).toISOString().slice(0, 10);
    const horario = { turmaId: turma.id, titulo: 'Treino extra de guarda', horaInicio: '20:30', horaFim: '21:30' };
    const hoje = (await authenticated(adminToken).post('/api/aulas/personalizadas')
      .send({ ...horario, id: randomUUID(), dataAula: data }).expect(201)).body;
    const futuro = (await authenticated(adminToken).post('/api/aulas/personalizadas')
      .send({ ...horario, id: randomUUID(), dataAula: amanha }).expect(201)).body;
    const portal = (await authenticated(alunoToken).get('/api/portal').expect(200)).body;
    assert.equal(portal.aulas.find((aula: Aula) => aula.id === hoje.id).titulo, horario.titulo);
    assert.equal(portal.aulas.find((aula: Aula) => aula.id === futuro.id).origemHorarioId, null);
    const checkin = (await authenticated(alunoToken).put(`/api/portal/aulas/${hoje.id}/checkin`).send({}).expect(200)).body;
    await authenticated(alunoToken).put(`/api/portal/aulas/${futuro.id}/checkin`).send({}).expect(200);
    const chamada = (await authenticated(adminToken).get(`/api/aulas/${hoje.id}`).expect(200)).body;
    assert.equal(chamada.checkins[0].id, checkin.id);
    await authenticated(adminToken).post(`/api/aulas/${hoje.id}/chamada`).send({ checkinIds: [checkin.id] }).expect(200);
    const confirmada = (await authenticated(alunoToken).get('/api/portal').expect(200)).body.aulas.find((aula: Aula) => aula.id === hoje.id);
    assert.equal(confirmada.presenca.presente, true);
    assert.deepEqual(await repo.list('HorarioTurma'), grade);
  });

  it('permite administrador local existente sem senha apenas quando habilitado, sem gerar sessão', async () => {
    const local = createApp(repo, { localAdmin: true });
    const before = (await repo.list('Sessao')).length;
    const response = await request(local).get('/api/auth/estado').set('Host', '127.0.0.1:3333').expect(200);
    assert.equal(response.body.usuario.perfil, 'admin');
    assert.equal(response.headers['set-cookie'], undefined);
    await request(local).get('/api/alunos').set('Host', 'localhost:3333').expect(200);
    assert.equal((await repo.list('Sessao')).length, before);
    await request(app).get('/api/alunos').set('Host', '127.0.0.1:3333').expect(401);
  });

  it('não libera administrador local por host externo, origem externa, acesso cruzado ou proxy', async () => {
    const local = createApp(repo, { localAdmin: true });
    for (const headers of [
      { Host: 'tatame.example.com' }, { Host: 'localhost', Origin: 'https://example.com' },
      { Host: 'localhost', 'Sec-Fetch-Site': 'cross-site' },
      ...['Forwarded','X-Forwarded-For','X-Forwarded-Host','X-Forwarded-Proto'].map(header => ({ Host: 'localhost', [header]: '127.0.0.1' })),
    ]) await request(local).get('/api/alunos').set(headers).expect(401);
  });

  it('ignora a opção local quando há origem publicada, modo produção ou bind aberto', async () => {
    for (const [key, value] of [['APP_ORIGIN', 'https://tatame.example.com'], ['NODE_ENV', 'production'], ['HOST', '0.0.0.0']]) {
      const before = process.env[key];
      try {
        process.env[key] = value;
        await request(createApp(repo, { localAdmin: true })).get('/api/alunos').set('Host', 'localhost').expect(401);
      } finally { if (before === undefined) delete process.env[key]; else process.env[key] = before; }
    }
  });

  it('preserva perfil de aluno autenticado mesmo com o acesso local habilitado', async () => {
    const local = createApp(repo, { localAdmin: true });
    const cookie = `${COOKIE}=${alunoToken}`;
    await request(local).get('/api/alunos').set('Host', 'localhost').set('Cookie', cookie).expect(403);
    const result = await request(local).get('/api/portal').set('Host', 'localhost').set('Cookie', cookie).expect(200);
    assert.equal(result.body.aluno.id, aluno.id);
  });

  it('não cria administrador automaticamente e permite voltar ao login por senha', async () => {
    const empty = new SqliteRepository(':memory:');
    try {
      const state = await request(createApp(empty, { localAdmin: true })).get('/api/auth/estado').set('Host', 'localhost').expect(200);
      assert.deepEqual(state.body, { configuracaoInicial: true, usuario: null });
    } finally { await empty.close(); }
    const normal = createApp(repo, { localAdmin: false });
    await request(normal).get('/api/alunos').set('Host', 'localhost').expect(401);
    const login = await write(normal).send({ email: 'admin@teste.invalid', senha: password }).expect(200);
    assert.equal(login.body.usuario.perfil, 'admin');
  });

  it('protege todas as APIs administrativas e não expõe cadastros sem sessão', async () => {
    for (const path of ['/alunos','/mensalidades','/dashboard','/aulas','/turmas','/presencas','/analytics','/analises','/health','/portal']) await request(app).get('/api' + path).expect(401);
    await request(app).post('/api/alunos').set('X-Tatame-Request', '1').send(aluno).expect(401);
    const state = await request(app).get('/api/auth/estado').expect(200);
    assert.deepEqual(state.body, { configuracaoInicial: false, usuario: null });
  });
  it('valida a senha, usa cookie HttpOnly/Strict e não devolve hashes ou tokens de sessão no JSON', async () => {
    const result = await write(app).send({ email: ' ADMIN@TESTE.INVALID ', senha: password }).expect(200);
    assert.match(result.headers['set-cookie'][0], /HttpOnly/); assert.match(result.headers['set-cookie'][0], /SameSite=Strict/);
    assert.equal(result.body.usuario.perfil, 'admin'); assert.equal(JSON.stringify(result.body).includes('Hash'), false);
    const token = result.headers['set-cookie'][0].split(';')[0].split('=')[1];
    assert.ok((await repo.list('Sessao')).some(item => item.tokenHash === tokenHash(token)));
    assert.ok(!(await repo.list('Sessao')).some(item => item.tokenHash === token));
    for (const email of ['admin@teste.invalid','desconhecido@teste.invalid']) {
      const failed = await write(app).send({ email, senha: 'incorreta' }).expect(401);
      assert.equal(failed.body.message, 'E-mail ou senha inválidos, ou acesso indisponível.');
    }
  });
  it('hashes usam sais independentes e comparação rejeita senha incorreta', async () => {
    const otherHash = await hashPassword(password);
    assert.notEqual(otherHash, encoded); assert.ok(!encoded.includes(password));
    assert.equal(await verifyPassword(password, otherHash), true);
    assert.equal(await verifyPassword('outra senha', otherHash), false);
  });
  it('rotaciona sessão ao entrar e revoga no logout; token forjado ou expirado não autentica', async () => {
    const result = await authenticated(adminToken).post('/api/auth/entrar').send({ email: 'admin@teste.invalid', senha: password }).expect(200);
    await authenticated(adminToken).get('/api/alunos').expect(401);
    const newCookie = result.headers['set-cookie'][0].split(';')[0];
    await request(app).post('/api/auth/sair').set('Cookie', newCookie).set('X-Tatame-Request','1').expect(204);
    await request(app).get('/api/alunos').set('Cookie', newCookie).expect(401);
    const session = (await repo.list('Sessao')).find(item => item.usuarioId === usuarioId)!;
    await repo.update('Sessao', session.id, { expiraEm: '2000-01-01T00:00:00.000Z' });
    await authenticated(alunoToken).get('/api/portal').expect(401);
    await authenticated('z'.repeat(43)).get('/api/alunos').expect(401);
  });
  it('bloqueia aluno nas áreas administrativas e limita o portal aos próprios dados', async () => {
    for (const path of ['/alunos','/mensalidades','/dashboard','/aulas','/turmas','/presencas','/analytics','/analises','/health']) await authenticated(alunoToken).get('/api' + path).expect(403);
    for (const item of [aluno, outro]) await repo.insert('Mensalidade', { id: randomUUID(), alunoId: item.id, competencia: today().slice(0,7), valorCentavos: 20000, dataVencimento: today(), dataPagamento: null, criadoEm: new Date().toISOString() });
    await repo.insert('CheckinAula', { id: randomUUID(), alunoId: outro.id, aulaId: aulas[0].id, nome: outro.nome, criadoEm: new Date().toISOString() });
    const result = await authenticated(alunoToken).get('/api/portal?alunoId=' + outro.id).expect(200);
    assert.equal(result.body.aluno.id, aluno.id); assert.equal(result.body.mensalidades.length, 1);
    assert.equal(result.body.aulas[0].checkin, null);
    assert.ok(!JSON.stringify(result.body).includes(outro.email)); assert.ok(!JSON.stringify(result.body,(key,value)=>key==='fotoUrl'?undefined:value).includes(outro.id));
    await authenticated(adminToken).get('/api/portal').expect(403);
  });
  it('não aceita alunoId do navegador nem permite ao aluno confirmar a própria presença', async () => {
    await authenticated(alunoToken).put(`/api/portal/aulas/${aulas[0].id}/checkin`).send({ alunoId: outro.id }).expect(400);
    await authenticated(alunoToken).put(`/api/aulas/${aulas[0].id}/chamada/${aluno.id}`).send({ presente: true }).expect(403);
    assert.equal((await repo.list('CheckinAula')).length, 0); assert.equal((await repo.list('PresencaAula')).length, 0);
  });
  it('permite vários treinos no dia, evita check-in duplicado e aguarda confirmação na chamada', async () => {
    const first = await authenticated(alunoToken).put(`/api/portal/aulas/${aulas[0].id}/checkin`).send({}).expect(200);
    const repeated = await authenticated(alunoToken).put(`/api/portal/aulas/${aulas[0].id}/checkin`).send({}).expect(200);
    assert.equal(first.body.id, repeated.body.id);
    await authenticated(alunoToken).put(`/api/portal/aulas/${aulas[1].id}/checkin`).send({}).expect(200);
    assert.equal((await repo.list('CheckinAula')).length, 2);
    for (const table of ['PresencaAula','Presenca','Mensalidade','AulaAlunoPrevisto'] as const) assert.equal((await repo.list(table)).length, 0);
    const detail = await authenticated(adminToken).get(`/api/aulas/${aulas[0].id}`).expect(200);
    assert.equal(detail.body.checkins.length, 1); assert.equal(detail.body.chamada.length, 0);
    await authenticated(adminToken).put(`/api/aulas/${aulas[0].id}/chamada/${aluno.id}`).send({ presente: true }).expect(201);
    const portal = await authenticated(alunoToken).get('/api/portal').expect(200);
    assert.equal(portal.body.aulas.find((item: Aula) => item.id === aulas[0].id).presenca.presente, true);
    assert.equal(portal.body.aulas.find((item: Aula) => item.id === aulas[1].id).presenca, null);
  });
  it('recusa passado, cancelamento, aula inexistente e data anterior à matrícula', async () => {
    await repo.update('Aula', aulas[0].id, { dataAula: '2020-01-01' });
    await authenticated(alunoToken).put(`/api/portal/aulas/${aulas[0].id}/checkin`).send({}).expect(400);
    await repo.update('Aula', aulas[0].id, { dataAula: today(), situacao: 'cancelada', motivoCancelamento: 'Teste', canceladaEm: new Date().toISOString() });
    await authenticated(alunoToken).put(`/api/portal/aulas/${aulas[0].id}/checkin`).send({}).expect(409);
    await authenticated(alunoToken).put(`/api/portal/aulas/${randomUUID()}/checkin`).send({}).expect(404);
    await repo.update('Aula', aulas[0].id, { situacao: 'agendada', motivoCancelamento: null, canceladaEm: null });
    await repo.update('Aluno', aluno.id, { dataMatricula: '2099-01-01' });
    await authenticated(alunoToken).put(`/api/portal/aulas/${aulas[0].id}/checkin`).send({}).expect(400);
  });
  it('cancela o próprio check-in futuro, libera a cota e preserva uma nova reserva após reenvio', async () => {
    const amanha = new Date(Date.parse(today()) + 86_400_000).toISOString().slice(0, 10);
    const [primeira, segunda] = aulas;
    for (const aula of aulas) await repo.update('Aula', aula.id, { dataAula: amanha });
    await repo.saveSaldoMensalAluno(aluno.id, 1);
    await repo.savePlanoAluno(aluno.id, { nome: 'Uma aula', limiteSemanal: 1 }, new Date().toISOString());
    const portal = authenticated(alunoToken);
    const primeiraUrl = `/api/portal/aulas/${primeira.id}/checkin`;
    const segundaUrl = `/api/portal/aulas/${segunda.id}/checkin`;
    const checkin = (await portal.put(primeiraUrl).send({}).expect(200)).body;
    const checkinOutro = await repo.saveCheckin(primeira.id, outro.id, new Date().toISOString());
    await request(app).delete(`${primeiraUrl}/${checkin.id}`).set('X-Tatame-Request', '1').expect(401);
    await portal.delete(`${primeiraUrl}/${checkinOutro.id}`).expect(204);
    await portal.put(segundaUrl).send({}).expect(403);
    await portal.delete(`${primeiraUrl}/${checkin.id}`).expect(204);
    const detalhes = (await authenticated(adminToken).get(`/api/aulas/${primeira.id}`).expect(200)).body;
    assert.deepEqual(detalhes.checkins.map((item: { id: string }) => item.id), [checkinOutro.id]);
    assert.deepEqual(detalhes.chamada, []);

    const nova = (await portal.put(primeiraUrl).send({}).expect(200)).body;
    assert.notEqual(nova.id, checkin.id);
    await portal.delete(`${primeiraUrl}/${checkin.id}`).expect(204);
    assert.equal((await repo.get('CheckinAula', nova.id))?.id, nova.id);
    await portal.delete(`${primeiraUrl}/${nova.id}`).expect(204);
    await portal.put(segundaUrl).send({}).expect(200);
  });
  it('permite cancelar check-in do dia até a marcação da chamada', async () => {
    const portal = authenticated(alunoToken);
    const url = `/api/portal/aulas/${aulas[0].id}/checkin`;
    const original = (await portal.put(url).send({}).expect(200)).body;
    await portal.delete(`${url}/${original.id}`).expect(204);
    const novo = (await portal.put(url).send({}).expect(200)).body;
    await authenticated(adminToken).put(`/api/aulas/${aulas[0].id}/chamada/${aluno.id}`).send({ presente: true }).expect(201);
    await portal.delete(`${url}/${novo.id}`).expect(409);
    assert.equal((await repo.get('CheckinAula', novo.id))?.id, novo.id);
    assert.equal((await repo.list('PresencaAula'))[0].presente, true);
  });
  it('inativação bloqueia sessão existente e novos logins do aluno', async () => {
    await repo.update('Aluno', aluno.id, { situacao: 'inativo' });
    await authenticated(alunoToken).get('/api/portal').expect(401);
    await write(app).send({ email: aluno.email, senha: password }).expect(401);
  });
  it('aluno com débito pode entrar, mas recebe somente mensagem e os próprios vencidos no portal', async () => {
    const debt = await cobrar();
    await cobrar({ alunoId: outro.id });
    await write(app).send({ email: aluno.email, senha: password }).expect(200);
    const result = await authenticated(alunoToken).get('/api/portal').expect(200);
    assert.equal(result.body.bloqueado, true);
    assert.match(result.body.mensagem, /check-in está bloqueado/);
    assert.deepEqual(Object.keys(result.body).sort(), ['bloqueado','mensagem','pendencias']);
    assert.deepEqual(result.body.pendencias.map((item: { id: string }) => item.id), [debt.id]);
    assert.equal(JSON.stringify(result.body).includes(outro.id), false);
    assert.equal(JSON.stringify(result.body).includes(aluno.telefone), false);
    assert.equal((await authenticated(alunoToken).get('/api/auth/estado')).body.usuario.alunoId, aluno.id);
  });
  it('vencer hoje, vencer no futuro e dívida de outro aluno não bloqueiam', async () => {
    await cobrar({ dataVencimento: today() });
    await cobrar({ competencia: '2025-12', dataVencimento: '2099-01-01' });
    await cobrar({ alunoId: outro.id });
    const result = await authenticated(alunoToken).get('/api/portal').expect(200);
    assert.equal(result.body.bloqueado, false); assert.equal(result.body.aluno.id, aluno.id);
    await authenticated(alunoToken).put(`/api/portal/aulas/${aulas[0].id}/checkin`).send({}).expect(200);
  });
  it('uma dívida criada após abrir a agenda impede check-in também dentro do repositório', async () => {
    assert.equal((await authenticated(alunoToken).get('/api/portal')).body.bloqueado, false);
    await cobrar();
    await authenticated(alunoToken).put(`/api/portal/aulas/${aulas[0].id}/checkin`).send({}).expect(403);
    await assert.rejects(repo.saveCheckin(aulas[0].id, aluno.id, new Date().toISOString()), /Débito em aberto/);
    assert.equal((await repo.list('CheckinAula')).length, 0);
    assert.equal((await authenticated(alunoToken).get('/api/portal')).body.bloqueado, true);
    await authenticated(adminToken).get('/api/alunos').expect(200);
    await authenticated(adminToken).put(`/api/aulas/${aulas[0].id}/chamada/${aluno.id}`).send({ presente: true }).expect(201);
  });
  it('pagamento de todos os vencidos libera a mesma sessão; estorno volta a restringir', async () => {
    const first = await cobrar();
    const second = await cobrar({ competencia: '2025-12', dataVencimento: '2025-12-10' });
    await cobrar({ alunoId: outro.id });
    await authenticated(adminToken).patch(`/api/mensalidades/${first.id}/pagamento`).send({ dataPagamento: today() }).expect(200);
    assert.equal((await authenticated(alunoToken).get('/api/portal')).body.pendencias.length, 1);
    await authenticated(adminToken).patch(`/api/mensalidades/${second.id}/pagamento`).send({ dataPagamento: today() }).expect(200);
    const result = await authenticated(alunoToken).get('/api/portal').expect(200);
    assert.equal(result.body.bloqueado, false); assert.equal(result.body.aluno.situacao, 'ativo');
    await authenticated(alunoToken).put(`/api/portal/aulas/${aulas[0].id}/checkin`).send({}).expect(200);
    await authenticated(adminToken).put(`/api/mensalidades/${first.id}`).send({ alunoId: first.alunoId, competencia: first.competencia, valorCentavos: first.valorCentavos, dataVencimento: first.dataVencimento, dataPagamento: null }).expect(200);
    assert.equal((await authenticated(alunoToken).get('/api/portal')).body.bloqueado, true);
    await authenticated(alunoToken).put(`/api/portal/aulas/${aulas[1].id}/checkin`).send({}).expect(403);
    assert.equal((await repo.list('CheckinAula')).length, 1);
  });
  it('restrição financeira preserva avisos e chamada anteriores e não troca senha ou cadastro', async () => {
    await authenticated(alunoToken).put(`/api/portal/aulas/${aulas[0].id}/checkin`).send({}).expect(200);
    await authenticated(adminToken).put(`/api/aulas/${aulas[0].id}/chamada/${aluno.id}`).send({ presente: true }).expect(201);
    const previousCheckins = await repo.list('CheckinAula'), previousCalls = await repo.list('PresencaAula');
    await cobrar();
    await authenticated(alunoToken).put(`/api/portal/aulas/${aulas[0].id}/checkin`).send({}).expect(403);
    assert.deepEqual(await repo.list('CheckinAula'), previousCheckins); assert.deepEqual(await repo.list('PresencaAula'), previousCalls);
    assert.equal((await repo.get('Aluno', aluno.id))?.situacao, 'ativo');
    assert.equal((await repo.get('Usuario', usuarioId))?.senhaHash, encoded);
  });
  it('check-ins simultâneos são idempotentes; marcação prévia do responsável não aceita novo aviso', async () => {
    const results = await Promise.all([1,2].map(() => authenticated(alunoToken).put(`/api/portal/aulas/${aulas[0].id}/checkin`).send({}).expect(200)));
    assert.equal(results[0].body.id,results[1].body.id); assert.equal((await repo.list('CheckinAula')).length,1);
    await authenticated(adminToken).put(`/api/aulas/${aulas[1].id}/chamada/${aluno.id}`).send({presente:false}).expect(201);
    await authenticated(alunoToken).put(`/api/portal/aulas/${aulas[1].id}/checkin`).send({}).expect(409);
  });
  it('uma sessão ligada à senha anterior continua inválida mesmo se sua gravação ocorrer após a troca', async () => {
    const previous = (await repo.list('Sessao')).find(item=>item.usuarioId===usuarioId)!;
    await repo.update('Usuario',usuarioId,{senhaHash:await hashPassword('outra frase ficticia de teste')});
    await repo.remove('Sessao',previous.id); await repo.insert('Sessao',previous);
    await authenticated(alunoToken).get('/api/portal').expect(401);
  });
  it('origem externa exige HTTPS, cookie Secure e configuração inicial previamente local', async () => {
    const previous=process.env.APP_ORIGIN;
    try {
      process.env.APP_ORIGIN='http://externo.invalid'; assert.throws(()=>createApp(repo),/HTTPS/);
      process.env.APP_ORIGIN='https://tatame.teste.invalid';
      const external=createApp(repo,{apiKey:''});
      const result=await request(external).post('/api/auth/entrar').set('X-Tatame-Request','1').set('Origin',process.env.APP_ORIGIN).send({email:aluno.email,senha:password}).expect(200);
      assert.match(result.headers['set-cookie'][0],/; Secure/);
      await request(external).post('/api/auth/configurar').set('X-Tatame-Request','1').set('Origin',process.env.APP_ORIGIN).send({}).expect(403);
    } finally { if(previous===undefined)delete process.env.APP_ORIGIN;else process.env.APP_ORIGIN=previous; }
  });
  it('preserva check-ins na exclusão de aula e exibe cancelamento sem transformar aviso em presença', async () => {
    await authenticated(alunoToken).put(`/api/portal/aulas/${aulas[0].id}/checkin`).send({}).expect(200);
    await authenticated(adminToken).delete(`/api/aulas/${aulas[0].id}`).expect(404);
    await authenticated(adminToken).patch(`/api/aulas/${aulas[0].id}/cancelamento`).send({ motivo: 'Mudança de agenda' }).expect(200);
    const portal = await authenticated(alunoToken).get('/api/portal').expect(200);
    assert.equal(portal.body.aulas.find((item: Aula) => item.id === aulas[0].id).situacao, 'cancelada');
    assert.equal((await repo.list('PresencaAula')).length, 0); assert.equal((await repo.list('CheckinAula')).length, 1);
  });
  it('permite convite temporário só para o primeiro acesso e rejeita links administrativos antigos de redefinição', async () => {
    await authenticated(adminToken).get(`/api/auth/alunos/${aluno.id}/convite`).expect(200, { acessoAtivado: true });
    await authenticated(adminToken).post(`/api/auth/alunos/${aluno.id}/convite`).expect(409);
    await repo.update('Usuario', usuarioId, { senhaHash: null });
    await authenticated(adminToken).get(`/api/auth/alunos/${aluno.id}/convite`).expect(200, { acessoAtivado: false });
    const previous = await authenticated(adminToken).post(`/api/auth/alunos/${aluno.id}/convite`).expect(201);
    const invite = await authenticated(adminToken).post(`/api/auth/alunos/${aluno.id}/convite`).expect(201);
    assert.notEqual(previous.body.token, invite.body.token);
    const user = await repo.get('Usuario', usuarioId);
    assert.equal(user?.conviteHash, tokenHash(invite.body.token)); assert.notEqual(user?.conviteHash, invite.body.token);
    await request(app).post('/api/auth/ativar').set('X-Tatame-Request','1').send({ token: previous.body.token, senha: password }).expect(400);
    await request(app).post('/api/auth/ativar').set('X-Tatame-Request','1').send({ token: invite.body.token, senha: 'livro12' }).expect(400);
    const activation = await request(app).post('/api/auth/ativar').set('X-Tatame-Request','1').send({ token: invite.body.token, senha: 'livro123' }).expect(200);
    assert.equal(activation.body.usuario.alunoId, aluno.id);
    await authenticated(alunoToken).get('/api/portal').expect(401);
    await request(app).post('/api/auth/ativar').set('X-Tatame-Request','1').send({ token: invite.body.token, senha: password }).expect(400);
    await authenticated(adminToken).post(`/api/auth/alunos/${aluno.id}/convite`).expect(409);
    await repo.update('Usuario', usuarioId, { conviteHash: tokenHash(previous.body.token), conviteExpiraEm: '9999-12-31T00:00:00.000Z' });
    await request(app).post('/api/auth/ativar').set('X-Tatame-Request','1').send({ token: previous.body.token, senha: password }).expect(400);
  });
  it('cria acesso apenas para aluno ativo; aluno não pode emitir convites ou configurar administrador', async () => {
    await authenticated(alunoToken).post(`/api/auth/alunos/${outro.id}/convite`).expect(403);
    await authenticated(alunoToken).post('/api/auth/configurar').send({}).expect(409);
    await repo.update('Aluno', outro.id, { situacao: 'inativo' });
    await authenticated(adminToken).post(`/api/auth/alunos/${outro.id}/convite`).expect(400);
    await repo.update('Aluno', outro.id, { situacao: 'ativo' });
    await authenticated(adminToken).post(`/api/auth/alunos/${outro.id}/convite`).expect(201);
    const user = (await repo.list('Usuario')).find(item => item.alunoId === outro.id)!;
    assert.equal(user.senhaHash, null);
    await authenticated(adminToken).delete(`/api/alunos/${outro.id}`).expect(409);
  });
  it('rejeita falsificação de origem e falta do cabeçalho de proteção, inclusive login', async () => {
    await request(app).post('/api/auth/entrar').send({ email: aluno.email, senha: password }).expect(403);
    await write(app).set('Origin','https://site-estranho.invalid').send({ email: aluno.email, senha: password }).expect(403);
    await write(app).set('Sec-Fetch-Site','cross-site').send({ email: aluno.email, senha: password }).expect(403);
    await authenticated(adminToken).delete(`/api/alunos/${outro.id}`).set('Origin','https://site-estranho.invalid').expect(403);
  });
  it('limita tentativas sem abrir acesso indevido', async () => {
    for (let index=0; index<20; index++) await write(app).send({}).expect(400);
    await write(app).send({ email: aluno.email, senha: password }).expect(429);
  });
});

it('configuração inicial cria um único administrador, exige ao menos oito caracteres e fecha após criação', async () => {
  const repo = new SqliteRepository(':memory:'); const app = createApp(repo, { apiKey: '' });
  try {
    assert.equal((await request(app).get('/api/auth/estado')).body.configuracaoInicial, true);
    await request(app).post('/api/auth/configurar').set('X-Tatame-Request','1').send({ nome: 'Admin', email: 'admin@teste.invalid', senha: 'ponte12' }).expect(400);
    const body = { nome: 'Admin', email: 'admin@teste.invalid', senha: 'ponte123' };
    const results = await Promise.all([1,2].map(() => request(app).post('/api/auth/configurar').set('X-Tatame-Request','1').send(body)));
    assert.deepEqual(results.map(item => item.status).sort(), [201,409]);
    assert.equal((await repo.list('Usuario')).length, 1);
    assert.equal((await request(app).get('/api/auth/estado')).body.configuracaoInicial, false);
    await request(app).post('/api/auth/configurar').set('X-Tatame-Request','1').send(body).expect(409);
  } finally { await repo.close(); }
});
