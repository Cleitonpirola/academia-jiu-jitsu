import { professoresDaAgenda } from '../equipe/professores-aula.js';
import { confirmadosAula, type CheckinAula, type PresencaAula } from '@tatame/shared';
import {rotasFoto} from '../equipe/fotos.js';
import {tecnicasPortalRouter} from '../tecnicas/routes.js';
import { atualizarComunicadosTecnicas } from '../tecnicas/comunicados.js';
import { Router } from 'express';
import { z } from 'zod';
import type { Repository } from '../../repository.js';
import { HttpError } from '../../http-error.js';
import { mensalidadePausada, statusOf, today } from '../../domain.js';
import { usuarioAtual } from './routes.js';
import { lerCobranca } from '../whatsapp/cobranca.js';
import { bloqueioFinanceiro } from './financial-access.js';
import { semana, usoPlano } from '../planos/rules.js';
import { saldoMensal } from '../planos/saldo-mensal.js';
import { condicoesPadrao, debitoVencido } from '../planos/debitos.js';
import { assertAcessoPortal } from './familia.js';
import { editarPerfilSchema } from './perfil.js';
import { verifyPassword } from './password.js';
import { contextoEvolucao, progressoGraduacao } from '../graduacoes/evolucao.js';

export function portalRouter(repo: Repository, responsavel=false, sincronizarAgenda:()=>Promise<void>=async()=>{}) {
  const router = Router({mergeParams:true});
  const tentativasEmail=new Map<string,{total:number;ate:number}>();
  const alunoId=(res: import('express').Response):string=>res.locals.portalAlunoId;
  router.use(async(req, res, next) => {
    const usuario=usuarioAtual(res);
    if (responsavel ? usuario.perfil!=='responsavel' : !(usuario.perfil==='aluno'||(usuario.perfil==='professor'&&usuario.alunoId))) throw new HttpError(403, 'Entre com a conta adequada para acessar esta área.');
    const id=responsavel?z.string().uuid().parse(req.params.alunoId):usuario.alunoId!;
    const aluno=await repo.get('Aluno',id);
    if(!aluno||aluno.situacao!=='ativo')throw new HttpError(403,'Cadastro indisponível.');
    assertAcessoPortal(aluno,await repo.list('ResponsavelAluno'),usuario);
    res.locals.portalAlunoId=id;
    next();
  });
  rotasFoto(router,repo,res=>({id:alunoId(res),alunoId:alunoId(res),usuarioId:null}));
  router.use('/tecnicas',tecnicasPortalRouter(repo));
  router.get('/perfil',async(_req,res)=>{
    if(responsavel)throw new HttpError(403,'A edição de perfil é exclusiva do próprio aluno.');
    const aluno=await repo.get('Aluno',alunoId(res));
    res.json({...aluno,email:usuarioAtual(res).email});
  });
  router.get('/graduacao',async(_req,res)=>res.json(progressoGraduacao(await contextoEvolucao(repo),alunoId(res))));
  router.post('/graduacao/solicitacao',async(req,res)=>{
    const input=z.object({versao:z.number().int().min(0)}).strict().parse(req.body);
    await repo.saveEvolucaoGraduacao(alunoId(res),usuarioAtual(res).id,{tipo:'solicitacao',versao:input.versao},new Date().toISOString());
    res.json(progressoGraduacao(await contextoEvolucao(repo),alunoId(res)));
  });
  router.put('/perfil',async(req,res)=>{
    if(responsavel)throw new HttpError(403,'A edição de perfil é exclusiva do próprio aluno.');
    const {senhaAtual,...input}=editarPerfilSchema.parse(req.body);
    const usuario=await repo.get('Usuario',usuarioAtual(res).id);
    let senhaHashVerificada:string|undefined;
    if(usuario&&input.email!==usuario.email.toLowerCase()){
      if(!senhaAtual)throw new HttpError(400,'Confirme sua senha atual para trocar o e-mail de acesso.');
      const now=Date.now();for(const [id,v] of tentativasEmail)if(v.ate<=now)tentativasEmail.delete(id);
      const tentativa=tentativasEmail.get(usuario.id)??{total:0,ate:now+15*60_000};
      if(tentativa.total>=10||tentativasEmail.size>=5000)throw new HttpError(429,'Muitas tentativas de confirmar a senha. Tente novamente em 15 minutos.');
      tentativa.total++;tentativasEmail.set(usuario.id,tentativa);
      if(!await verifyPassword(senhaAtual,usuario.senhaHash))throw new HttpError(400,'Senha atual incorreta. Seus dados não foram alterados.');
      senhaHashVerificada=usuario.senhaHash!;
    }
    res.json(await repo.savePerfilAluno(usuarioAtual(res).id,res.locals.sessao?.id??'',input,senhaHashVerificada));
  });
  router.get('/comunicados',async(_req,res)=>{
    await atualizarComunicadosTecnicas(repo);
    res.json((await repo.list('ComunicadoAluno')).filter(c=>c.alunoId===alunoId(res)&&c.destinatarioId===usuarioAtual(res).id).sort((a,b)=>b.criadoEm.localeCompare(a.criadoEm)));
  });
  router.put('/comunicados/:id/resposta',async(req,res)=>{
    const comunicado=await repo.get('ComunicadoAluno',z.string().uuid().parse(req.params.id));
    if(!comunicado||comunicado.alunoId!==alunoId(res)||comunicado.destinatarioId!==usuarioAtual(res).id)throw new HttpError(404,'Comunicado não encontrado.');
    const {resposta}=z.object({resposta:z.enum(['ciente','aceito','recusado'])}).strict().parse(req.body);
    if(comunicado.tipo==='aviso'?resposta!=='ciente':resposta==='ciente')throw new HttpError(400,'Resposta incompatível com o comunicado.');
    res.json(await repo.responderComunicado(comunicado.id,usuarioAtual(res).id,resposta,new Date().toISOString()));
  });
  router.get('/debitos',async(_req,res)=>res.json((await repo.list('DebitoAula')).filter(item=>item.alunoId===alunoId(res)).sort((a,b)=>b.criadoEm.localeCompare(a.criadoEm))));
  router.post('/aulas/:id/adicional',async(req,res)=>{
    const id=z.string().uuid().parse(req.params.id);
    const {confirmo,...aceite}=z.object({confirmo:z.literal(true),valorEsperadoCentavos:z.number().int().positive(),prazoEsperadoDias:z.number().int().min(1).max(90)}).strict().parse(req.body);
    res.status(201).json(await repo.confirmarAulaAdicional(alunoId(res),id,aceite,new Date().toISOString(),usuarioAtual(res)));
  });
  router.get('/', async (_req, res) => {
    const id = alunoId(res);
    const aluno = await repo.get('Aluno', id);
    if (!aluno || aluno.situacao !== 'ativo') throw new HttpError(403, 'Cadastro indisponível.');
    const mensalidades = await repo.list('Mensalidade');
    const cobranca = await lerCobranca(repo);
    const bloqueio = aluno.bolsista ? null : bloqueioFinanceiro(mensalidades, id, today(), cobranca.diasBloqueio);
    if (bloqueio) { res.json({...bloqueio,mensagem:cobranca.mensagemBloqueio}); return; }
    await sincronizarAgenda();
    const [aulas, checkins, chamada, antigas, planos, liberacoes, todosDebitos, config, eventosFaixa] = await Promise.all([repo.list('Aula'), repo.list('CheckinAula'), repo.list('PresencaAula'), repo.list('Presenca'), repo.list('PlanoAluno'), repo.list('LiberacaoAula'),repo.list('DebitoAula'),repo.get('ConfiguracaoAcademia','principal'),repo.listarTrocasFaixa(id)]);
    const debitos=todosDebitos.filter(item=>item.alunoId===id), condicoes=config ?? condicoesPadrao;
    const participacao=new Map<string,{checkins:CheckinAula[];chamada:PresencaAula[]}>();
    const registros=(aulaId:string)=>{let row=participacao.get(aulaId);if(!row){row={checkins:[],chamada:[]};participacao.set(aulaId,row);}return row;};
    for(const item of checkins)registros(item.aulaId).checkins.push(item);
    for(const item of chamada)registros(item.aulaId).chamada.push(item);
    const meusCheckins = new Map(checkins.filter(item => item.alunoId === id).map(item => [item.aulaId, item]));
    const minhasPresencas = new Map(chamada.filter(item => item.alunoId === id).map(item => [item.aulaId, item]));
    const hoje = today();
    const contexto = { plano: planos.find(item => item.alunoId === id) ?? null, aulas, checkins, chamada, antigas, liberacoes, debitos };
    const plano = usoPlano(contexto, id, hoje);
    const saldo = saldoMensal(aluno, aulas, checkins, hoje, debitos);
    const resolverProfessores = professoresDaAgenda(await repo.list('AulaProfessor'), await repo.list('Usuario'), await repo.list('Aluno'));
    const porSemana = new Map([[plano.inicioSemana, plano]]);
    const porMes = new Map([[saldo.competencia, saldo]]);
    const agenda = aulas.filter(aula => aula.dataAula >= aluno.dataMatricula).map(aula => {
      let limiteMensalAtingido = false, limiteSemanalAtingido = false, liberacaoSemanal = false;
      if (aula.dataAula >= hoje && aula.situacao === 'agendada') {
        const { inicioSemana } = semana(aula.dataAula);
        const competencia = aula.dataAula.slice(0, 7);
        const uso = porSemana.get(inicioSemana) ?? usoPlano(contexto, id, aula.dataAula);
        const saldoDaAula = porMes.get(competencia) ?? saldoMensal(aluno, aulas, checkins, aula.dataAula, debitos);
        porSemana.set(inicioSemana, uso);
        porMes.set(competencia, saldoDaAula);
        limiteMensalAtingido = saldoDaAula.limiteAtingido;
        limiteSemanalAtingido = uso.limiteAtingido;
        liberacaoSemanal = uso.aulasLiberadas.includes(aula.id);
      }
      const participantes=aula.situacao==='agendada'&&aula.dataAula>=hoje
        ? confirmadosAula(participacao.get(aula.id)??{checkins:[],chamada:[]}).map(({alunoId,nome})=>({nome,fotoUrl:`/api/equipe/alunos/${encodeURIComponent(alunoId)}/foto`})) : [];
      return { ...aula, professores: resolverProfessores(aula), participantes, checkin: meusCheckins.get(aula.id) ?? null, presenca: minhasPresencas.get(aula.id) ?? null, limiteMensalAtingido, limiteSemanalAtingido, liberacaoSemanal };
    }).sort((a, b) => (a.dataAula + a.horaInicio).localeCompare(b.dataAula + b.horaInicio));
    const preferencias = aluno.dataNascimento.slice(5) === hoje.slice(5) ? await repo.get('PreferenciasAcademia','principal') : undefined;
    const troca = eventosFaixa.find(evento => {
      if (evento.versaoEstado === 1 && evento.tipo === 'ajuste') return false;
      return evento.faixaAnteriorId && evento.faixaNovaId
        ? evento.faixaAnteriorId !== evento.faixaNovaId
        : evento.faixaAnterior !== evento.faixaNova;
    });
    const faixaDaTroca = troca && (troca.faixaNovaId && aluno.faixaId
      ? troca.faixaNovaId === aluno.faixaId
      : troca.faixaNova === aluno.faixa);
    res.json({ bloqueado: false, aluno, aulas: agenda,
      mensagemAniversario: preferencias?.mensagemAniversario ?? null,
      trocaFaixa: troca && faixaDaTroca ? {id: troca.id, faixa: aluno.faixa} : null,
      mensalidades: mensalidades.filter(item => item.alunoId === id && !mensalidadePausada(item, aluno)).map(item => ({ ...item, status: statusOf(item) })).sort((a, b) => b.dataVencimento.localeCompare(a.dataVencimento)),
      historicoAntigo: antigas.filter(item => item.alunoId === id).sort((a, b) => b.dataTreino.localeCompare(a.dataTreino)),
      plano, saldoMensal: saldo, debitos, debitoVencido:debitos.some(item=>debitoVencido(item)),
      condicoesAdicionais:{valorAulaAdicionalCentavos:condicoes.valorAulaAdicionalCentavos,prazoPagamentoDias:condicoes.prazoPagamentoDias},
    });
  });
  router.put('/aulas/:id/checkin', async (req, res) => {
    z.object({}).strict().parse(req.body ?? {});
    const id = z.string().uuid().parse(req.params.id);
    res.json(await repo.saveCheckin(id, alunoId(res), new Date().toISOString(),usuarioAtual(res)));
  });
  router.delete('/aulas/:id/checkin/:checkinId', async (req, res) => {
    const { id, checkinId } = z.object({ id: z.string().uuid(), checkinId: z.string().uuid() }).parse(req.params);
    await repo.cancelCheckin(id, alunoId(res), checkinId, usuarioAtual(res));
    res.sendStatus(204);
  });
  return router;
}
