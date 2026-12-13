import { it } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import supertest from 'supertest';
import { SqliteRepository } from './repository.js';
import { createApp, request } from './test-auth-helper.js';
import { BibliotecaVideos, configurarBibliotecaVideos, type ProvedorVideo } from './modules/tecnicas/fontes.js';
import { tokenHash } from './modules/auth/password.js';
import { today } from './domain.js';
import { HttpError } from './http-error.js';

const agora = new Date().toISOString();
async function fixture() {
  const repo = new SqliteRepository(':memory:');
  const alunoId = randomUUID(), usuarioId = randomUUID(), token = 'p'.repeat(43);
  await repo.saveCadastroAluno({id:alunoId,nome:'Aluno da biblioteca',email:'aluno@teste.invalid',telefone:'11999999999',dataNascimento:'2000-01-01',faixa:'Branca',situacao:'ativo',dataMatricula:'2020-01-01',criadoEm:agora}, true);
  await repo.insert('Usuario', {id:usuarioId,alunoId,nome:'Aluno da biblioteca',email:'aluno@teste.invalid',perfil:'aluno',senhaHash:'fixture',conviteHash:null,conviteExpiraEm:null,criadoEm:agora});
  await repo.insert('Sessao', {id:randomUUID(),usuarioId,tokenHash:tokenHash(token),credencialHash:tokenHash('fixture'),expiraEm:'2099-01-01',criadoEm:agora});
  const headers = {Cookie:`tatame_sessao=${token}`, 'X-Tatame-Request':'1'};
  const input = {titulo:'Técnica sem fornecedor definido',descricao:'Detalhes da aula',semana:today(),tipoTreino:'Com kimono',url:'videoqa://arquivo-1',publicado:true};
  return {repo,alunoId,headers,input};
}

// Simulador apenas em testes; não existe modo fictício ativável por variável de produção.
function provedor(corpo: string, chamadas: string[]): ProvedorVideo {
  return {
    aceita: ref => ref.startsWith('videoqa://'), normalizar: ref => ref,
    async validar(ref) { chamadas.push('validar:' + ref); },
    async player(_ref, rota) { chamadas.push('player'); return {url:rota,player:'interno'}; },
    async reproduzir(_ref, _req, res) { chamadas.push('reproduzir'); res.type('video/mp4').send(Buffer.from(corpo)); },
  };
}

it('biblioteca troca o provedor sem mudar vídeo/acesso e autoriza antes de chamar o armazenamento', async () => {
  const f = await fixture();
  try {
    const chamadas: string[] = [];
    const app = createApp(f.repo,{bibliotecaVideos:new BibliotecaVideos([provedor('arquivo-A',chamadas)])});
    const admin = request(app), aluno = supertest(app);
    await admin.put('/api/tecnicas/configuracao').send({ativa:true,valorMensalCentavos:1000,instrucoes:''}).expect(200);
    const video = (await admin.post('/api/tecnicas/videos').send(f.input).expect(201)).body;
    const rota = `/api/portal/tecnicas/${video.id}`;
    await aluno.get(rota+'/assistir').expect(401);
    await aluno.get(rota+'/assistir').set(f.headers).expect(403);
    await aluno.get(rota+'/reproduzir').set(f.headers).expect(403);
    assert.deepEqual(chamadas,['validar:videoqa://arquivo-1']);
    const catalogo = (await aluno.get('/api/portal/tecnicas').set(f.headers).expect(200)).body;
    assert.equal(catalogo.videos[0].url, undefined);
    await admin.put('/api/tecnicas/acessos/'+f.alunoId).send({validoAte:today()}).expect(200);
    const player = (await aluno.get(rota+'/assistir').set(f.headers).expect(200)).body;
    assert.equal(player.url,rota+'/reproduzir');
    assert.equal((await aluno.get(player.url).set(f.headers).expect(200)).body.toString(),'arquivo-A');

    const antes = await f.repo.get('VideoTecnica', video.id);
    const outroApp = createApp(f.repo,{bibliotecaVideos:new BibliotecaVideos([provedor('arquivo-B',[])])});
    assert.equal((await supertest(outroApp).get(player.url).set(f.headers).expect(200)).body.toString(),'arquivo-B');
    assert.deepEqual(await f.repo.get('VideoTecnica', video.id), antes);
    assert.equal((await f.repo.list('AcessoTecnicas')).length,1);
    assert.equal((await f.repo.list('LoteComunicado')).length,1);
    await admin.delete('/api/tecnicas/acessos/'+f.alunoId).expect(204);
    await supertest(outroApp).get(player.url).set(f.headers).expect(403);
  } finally { await f.repo.close(); }
});

it('publicação gera comunicado com Estou ciente; edição/republicação não duplicam nem liberam acesso', async () => {
  const f = await fixture();
  try {
    const app = createApp(f.repo,{bibliotecaVideos:new BibliotecaVideos([provedor('',[])])});
    const admin = request(app), aluno = supertest(app);
    await admin.put('/api/tecnicas/configuracao').send({ativa:true,valorMensalCentavos:1000,instrucoes:''}).expect(200);
    const video = (await admin.post('/api/tecnicas/videos').send({...f.input,publicado:false}).expect(201)).body;
    assert.equal((await aluno.get('/api/portal/comunicados').set(f.headers)).body.length,0);
    await admin.put('/api/tecnicas/videos/'+video.id).send(f.input).expect(200);
    const [aviso] = (await aluno.get('/api/portal/comunicados').set(f.headers).expect(200)).body;
    assert.equal(aviso.titulo,'Nova técnica: '+f.input.titulo);
    assert.equal(aviso.resposta,null);
    await aluno.put(`/api/portal/comunicados/${aviso.id}/resposta`).set(f.headers).send({resposta:'ciente'}).expect(200);
    await admin.put('/api/tecnicas/videos/'+video.id).send({...f.input,publicado:false}).expect(200);
    await admin.put('/api/tecnicas/videos/'+video.id).send({...f.input,titulo:'Título corrigido'}).expect(200);
    const avisos = (await aluno.get('/api/portal/comunicados').set(f.headers)).body;
    assert.equal(avisos.length,1);
    assert.equal(avisos[0].resposta,'ciente');
    const historico = (await admin.get(`/api/alunos/${f.alunoId}/comunicados`).expect(200)).body;
    assert.equal(historico[0].respondidoEm, avisos[0].respondidoEm);
    assert.equal((await f.repo.list('AcessoTecnicas')).length,0);
    assert.equal((await f.repo.list('Mensalidade')).length,0);
  } finally { await f.repo.close(); }
});

it('vídeo agendado aparece no comunicado na primeira consulta autenticada após a data', async () => {
  const f = await fixture();
  try {
    const app = createApp(f.repo,{bibliotecaVideos:new BibliotecaVideos([provedor('',[])])});
    const admin = request(app), aluno = supertest(app);
    await admin.put('/api/tecnicas/configuracao').send({ativa:true,valorMensalCentavos:1000,instrucoes:''}).expect(200);
    const video = (await admin.post('/api/tecnicas/videos').send({...f.input,semana:'2099-01-01'}).expect(201)).body;
    assert.equal((await aluno.get('/api/portal/comunicados').set(f.headers)).body.length,0);
    // Simula a chegada da data sem passar novamente pelo método que publica/enfileira.
    await f.repo.update('VideoTecnica',video.id,{semana:today()});
    await aluno.get('/api/portal/comunicados').expect(401);
    assert.equal((await f.repo.list('LoteComunicado')).length,0);
    assert.equal((await aluno.get('/api/portal/comunicados').set(f.headers).expect(200)).body.length,1);
    assert.equal((await admin.get('/api/comunicados/lotes').expect(200)).body.length,1);
    assert.equal((await aluno.get('/api/portal/tecnicas').set(f.headers).expect(200)).body.videos.length,1);
    assert.equal((await f.repo.list('LoteComunicado')).length,1);
  } finally { await f.repo.close(); }
});

it('provedor indisponível ou origem desconhecida não publica vídeo nem comunicado', async () => {
  const f = await fixture();
  try {
    const fonte = provedor('',[]);
    fonte.validar = async () => { throw new HttpError(503,'Armazenamento indisponível.'); };
    const admin = request(createApp(f.repo,{bibliotecaVideos:new BibliotecaVideos([fonte])}));
    await admin.put('/api/tecnicas/configuracao').send({ativa:true,valorMensalCentavos:1000,instrucoes:''}).expect(200);
    await admin.post('/api/tecnicas/videos').send(f.input).expect(503);
    await admin.post('/api/tecnicas/videos').send({...f.input,url:'https://origem-desconhecida.invalid/video'}).expect(400);
    assert.equal((await f.repo.list('VideoTecnica')).length,0);
    assert.equal((await f.repo.list('LoteComunicado')).length,0);
    await admin.post('/api/tecnicas/uploads').send({tamanho:100,tipo:'video/mp4'}).expect(503);
  } finally { await f.repo.close(); }
});

it('sem fornecedor configurado mantém bloqueios e preserva referências privadas existentes', async () => {
  const fontes = configurarBibliotecaVideos();
  assert.equal(fontes.normalizar('https://drive.google.com/file/d/arquivo-teste-2026/view'),'drive://arquivo-teste-2026');
  assert.equal(fontes.normalizar('drive://arquivo-teste-2026'),'drive://arquivo-teste-2026');
  await assert.rejects(fontes.validar('drive://arquivo-teste-2026',{usuarioId:randomUUID()}), {status:503});
  await assert.rejects(async () => fontes.prepararUpload(randomUUID(),100), {status:503});
  for (const ref of ['http://youtu.be/abcdefghijk','https://127.0.0.1/video','https://drive.google.com.evil.invalid/video','javascript:alert(1)']) {
    assert.throws(() => fontes.normalizar(ref), {status:400});
  }
});
