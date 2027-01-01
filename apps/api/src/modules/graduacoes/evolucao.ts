import { limiteGrausFaixa, dentroIdades } from '@tatame/shared';
import { randomUUID, createHash } from 'node:crypto';
import { z } from 'zod';
import type { Aluno, Aula, PresencaAula, FaixaGraduacao, GrauFaixa, RegraGraduacao, EstadoGraduacao, EventoGraduacao, ProgressoGraduacao, MetaGraduacao, RegistroHistoricoFaixa, ResponsavelAluno, CategoriaGraduacao, ResumoGraduando } from '@tatame/shared';
import type { Usuario } from '../auth/models.js';
import type { Repository } from '../../repository.js';
import { isDate, today } from '../../domain.js';
import { HttpError } from '../../http-error.js';
import { graduacaoValida } from './rules.js';
import { assertAcessoPortal } from '../auth/familia.js';

export const regraEvolucaoSchema = z.object({ regraId:z.string().uuid().optional(), idadeMinima:z.number().int().min(0).max(150).nullable().default(null), idadeMaxima:z.number().int().min(0).max(150).nullable().default(null), aulasPorGrau:z.number().int().min(1).max(100000).nullable(), mesesPorGrau:z.null().default(null), grausParaFaixa:z.number().int().min(0).max(99).optional(), mesesMinimosFaixa:z.literal(0).default(0), proximaFaixaId:z.string().uuid().nullable().optional() }).strict();
const versao = z.number().int().min(0);
export const evolucaoSchema = z.discriminatedUnion('tipo', [
  z.object({tipo:z.literal('ajuste'),versao,faixaId:z.string().uuid(),grauId:z.string().uuid().nullable(),grauNumero:z.number().int().min(0).max(99).optional(),dataInicioFaixa:z.string().refine(isDate).refine(v=>v<=today(),'A data não pode estar no futuro.'),aulasAnteriores:z.number().int().min(0).max(100000),motivo:z.string().trim().min(5).max(500).default('Graduação ajustada pelo professor.')}).strict().refine(v=>v.grauNumero===undefined||v.grauId===null,'Informe o código ou o número do grau.'),
  z.object({tipo:z.literal('grau'),versao,regraAssinatura:z.string().length(64)}).strict(), z.object({tipo:z.literal('faixa'),versao,regraAssinatura:z.string().length(64)}).strict(),
]);
export type EntradaEvolucao = z.infer<typeof evolucaoSchema> | {tipo:'solicitacao';versao:number};
export interface ContextoEvolucao { categorias?:CategoriaGraduacao[]; alunos:Aluno[];faixas:FaixaGraduacao[];graus:GrauFaixa[];regras:RegraGraduacao[];estados:EstadoGraduacao[];eventos:EventoGraduacao[];aulas:Aula[];chamada:PresencaAula[];usuarios:Usuario[];vinculos:ResponsavelAluno[] }
export async function contextoEvolucao(repo:Pick<Repository,'list'>):Promise<ContextoEvolucao> {
  const [categorias,alunos,faixas,graus,regras,estados,eventos,aulas,chamada,usuarios,vinculos] = await Promise.all([repo.list('CategoriaGraduacao'),repo.list('Aluno'),repo.list('FaixaGraduacao'),repo.list('GrauFaixa'),repo.list('RegraGraduacao'),repo.list('EstadoGraduacao'),repo.list('EventoGraduacao'),repo.list('Aula'),repo.list('PresencaAula'),repo.list('Usuario'),repo.list('ResponsavelAluno')]);
  return {categorias,alunos,faixas,graus,regras,estados,eventos,aulas,chamada,usuarios,vinculos};
}
export const assinaturaRegra=(regra:RegraGraduacao|null)=>regra?createHash('sha256').update(JSON.stringify(['regras-idades-v2',regra.id,regra.idadeMinima,regra.idadeMaxima,regra.faixaId,regra.aulasPorGrau,regra.grausParaFaixa,regra.proximaFaixaId,regra.atualizadoEm])).digest('hex'):null;

const snapshotHistorico = z.object({
  estadoAnterior: z.object({
    dataInicio: z.string().refine(isDate),
    aulasConfirmadas: z.number().int().nonnegative(),
    aulasAnteriores: z.number().int().nonnegative(),
  }),
});

function lerEstadoAnterior(snapshot: string | null) {
  if (!snapshot) return null;
  try {
    const resultado = snapshotHistorico.safeParse(JSON.parse(snapshot));
    return resultado.success ? resultado.data.estadoAnterior : null;
  } catch {
    return null;
  }
}

function projetarHistoricoFaixas(eventos: EventoGraduacao[]): RegistroHistoricoFaixa[] {
  const historico: RegistroHistoricoFaixa[] = [];
  for (const evento of eventos) {
    if (evento.tipo !== 'faixa' && evento.tipo !== 'ajuste') continue;
    const anterior = lerEstadoAnterior(evento.regraSnapshot);
    if (!anterior && evento.tipo === 'ajuste' && evento.aulasConsideradas === 0) continue;
    historico.push({
      eventoId: evento.id,
      tipo: evento.tipo,
      faixa: evento.faixaAnterior,
      grau: evento.grauAnterior,
      registradoEm: evento.criadoEm,
      aulasTotal: evento.aulasConsideradas,
      dataInicio: anterior?.dataInicio ?? null,
      aulasConfirmadas: anterior?.aulasConfirmadas ?? null,
      aulasAnteriores: anterior?.aulasAnteriores ?? null,
    });
  }
  return historico;
}

// Idade em anos completos na data de avaliação, sem conversão de fuso horário.
export function idadeEm(dataNascimento:string,referencia:string):number|null {
  if(!isDate(dataNascimento)||dataNascimento>referencia)return null;
  return Number(referencia.slice(0,4))-Number(dataNascimento.slice(0,4))-(referencia.slice(5)<dataNascimento.slice(5)?1:0);
}
export function selecionarRegra(ctx:ContextoEvolucao,aluno:Aluno,faixa:FaixaGraduacao|undefined,referencia:string):RegraGraduacao|null {
  if(!faixa)return null;
  const categoria=ctx.categorias?.find(c=>c.id===faixa.categoriaId),idade=idadeEm(aluno.dataNascimento,referencia);
  if(categoria&&(categoria.situacao!=='ativo'||(categoria.idadeMinima!==null||categoria.idadeMaxima!==null)&&(idade===null||!dentroIdades(idade,categoria))))return null;
  const regras=ctx.regras.filter(r=>r.faixaId===faixa.id);
  return (idade===null?null:regras.find(r=>r.idadeMinima!=null&&dentroIdades(idade,r)))??regras.find(r=>r.idadeMinima==null)??null;
}

export function progressoGraduacao(ctx:ContextoEvolucao,alunoId:string,referencia=today()):ProgressoGraduacao {
  const aluno=ctx.alunos.find(a=>a.id===alunoId);if(!aluno)throw new HttpError(404,'Aluno não encontrado.');
  const faixa=ctx.faixas.find(f=>f.id===aluno.faixaId||!aluno.faixaId&&f.nome===aluno.faixa);
  const estado=ctx.estados.find(e=>e.alunoId===alunoId&&e.faixaId===faixa?.id)??null;
  const original=selecionarRegra(ctx,aluno,faixa,referencia);
  const limiteRegistro=faixa?limiteGrausFaixa(faixa):null;
  const regra=original?{...original,grausParaFaixa:limiteRegistro??original.grausParaFaixa}:null;
  const grauAtual=ctx.graus.find(g=>g.id===aluno.grauId)?.numero??null;
  const marco=new Set<string>(estado?JSON.parse(estado.marcoAulas):[]);
  const aulas=new Set(ctx.aulas.filter(a=>a.situacao==='agendada'&&a.dataAula<=referencia&&estado&&a.dataAula>=estado.dataInicioFaixa).map(a=>a.id));
  const aulasConfirmadas=new Set(ctx.chamada.filter(p=>p.alunoId===alunoId&&Boolean(p.presente)&&aulas.has(p.aulaId)&&!marco.has(p.aulaId)).map(p=>p.aulaId)).size;
  const aulasAnteriores=estado?.aulasAnteriores??0,aulasTotal=aulasConfirmadas+aulasAnteriores;
  const meta=(alvo:number):MetaGraduacao=>{
    const aulasNecessarias=regra?.aulasPorGrau==null?null:regra.aulasPorGrau*alvo;
    // Campos temporais antigos permanecem no histórico, sem bloquear a evolução atual.
    const dataMinima='';
    return {aulasNecessarias,aulasRestantes:Math.max(0,(aulasNecessarias??0)-aulasTotal),dataMinima,apto:Boolean(estado&&regra&&aulasNecessarias!==null&&faixa?.situacao==='ativo'&&aluno.situacao==='ativo'&&aulasTotal>=aulasNecessarias)};
  };
  const proximoGrau=regra&&(grauAtual??0)<regra.grausParaFaixa?(grauAtual??0)+1:null;
  const metaGrau=proximoGrau===null?null:meta(proximoGrau);
  if(metaGrau&&(grauAtual===null||!ctx.graus.some(g=>g.faixaId===faixa?.id&&g.numero===proximoGrau&&g.situacao==='ativo')))metaGrau.apto=false;
  const destino=ctx.faixas.find(f=>f.id===regra?.proximaFaixaId&&f.situacao==='ativo'),metaFaixa=destino&&regra?meta(regra.grausParaFaixa):null;
  if(metaFaixa&&((grauAtual??0)<regra!.grausParaFaixa||grauAtual===null&&regra!.grausParaFaixa>0))metaFaixa.apto=false;
  const historico=ctx.eventos.filter(e=>e.alunoId===alunoId).sort((a,b)=>b.criadoEm.localeCompare(a.criadoEm)||b.id.localeCompare(a.id));
  return {alunoId,nome:aluno.nome,faixa:aluno.faixa,grauAtual,estado,regra,regraAssinatura:assinaturaRegra(regra),aulasConfirmadas,aulasAnteriores,aulasTotal,proximoGrau,metaGrau,proximaFaixa:destino?.nome??null,metaFaixa,solicitacaoPendente:historico.some(e=>e.tipo==='solicitacao'&&e.versaoEstado===estado?.versao),historico,historicoFaixas:projetarHistoricoFaixas(historico)};
}
export function listarGraduandos(ctx: ContextoEvolucao, referencia = today()): ResumoGraduando[] {
  return ctx.alunos.filter(aluno => aluno.situacao === 'ativo').map(aluno => {
    const progresso = progressoGraduacao(ctx, aluno.id, referencia);
    return {
      alunoId: aluno.id,
      nome: aluno.nome,
      faixa: progresso.faixa,
      grauAtual: progresso.grauAtual,
      aulasNaFaixa: progresso.estado ? progresso.aulasTotal : null,
      aptoGrau: progresso.metaGrau?.apto ?? false,
      aptoFaixa: progresso.metaFaixa?.apto ?? false,
      solicitacaoPendente: progresso.solicitacaoPendente,
    };
  });
}

export function planejarRegra(ctx:ContextoEvolucao,faixaId:string,body:unknown,timestamp:string) {
  const input=regraEvolucaoSchema.parse(body),faixa=ctx.faixas.find(f=>f.id===faixaId);
  if(!faixa)throw new HttpError(404,'Faixa não encontrada.');
  if(faixa.situacao!=='ativo')throw new HttpError(409,'Ative a faixa para configurar a evolução.');
  if(input.idadeMinima===null&&input.idadeMaxima!==null||input.idadeMinima!==null&&input.idadeMaxima!==null&&input.idadeMinima>input.idadeMaxima)throw new HttpError(400,'Informe um intervalo de idade válido, começando pela idade mínima.');
  const categoria=ctx.categorias?.find(c=>c.id===faixa.categoriaId);
  if(categoria?.situacao==='inativo')throw new HttpError(409,'Ative a categoria antes de configurar regras.');
  if(input.idadeMinima!==null&&(input.idadeMinima<(categoria?.idadeMinima??0)||(input.idadeMaxima??150)>(categoria?.idadeMaxima??150)))throw new HttpError(400,'O intervalo da regra deve estar dentro das idades da categoria.');
  const anteriores=ctx.regras.filter(r=>r.faixaId===faixaId);
  const anterior=input.regraId?anteriores.find(r=>r.id===input.regraId):anteriores.find(r=>(r.idadeMinima??null)===input.idadeMinima);
  if(input.regraId&&!anterior)throw new HttpError(404,'Regra não encontrada nesta faixa.');
  if(!input.regraId&&input.idadeMinima!==null&&anterior)throw new HttpError(409,'Já existe uma regra com essa idade inicial. Edite a regra existente.');
  if(anteriores.some(r=>r.id!==anterior?.id&&(input.idadeMinima===null?r.idadeMinima==null:r.idadeMinima!=null&&input.idadeMinima<=(r.idadeMaxima??150)&&(input.idadeMaxima??150)>=r.idadeMinima)))throw new HttpError(409,'Já existe uma regra para parte dessas idades. Use intervalos sem sobreposição.');
  const limite=limiteGrausFaixa(faixa),grausParaFaixa=limite??input.grausParaFaixa??anterior?.grausParaFaixa??0;
  if(limite!==null&&input.grausParaFaixa!==undefined&&input.grausParaFaixa!==limite)throw new HttpError(400,`O total de graus deve corresponder ao limite ${limite} da faixa.`);
  if(limite!==null&&grausParaFaixa>limite)throw new HttpError(400,`Esta faixa permite até o ${limite}º grau.`);
  const proximaFaixaId=input.proximaFaixaId===undefined?anterior?.proximaFaixaId??null:input.proximaFaixaId;
  if(input.proximaFaixaId!==undefined&&(proximaFaixaId===faixaId||proximaFaixaId&&!ctx.faixas.some(f=>f.id===proximaFaixaId&&f.situacao==='ativo')))throw new HttpError(400,'Escolha outra faixa ativa como destino.');
  const graus:GrauFaixa[]=[];
  for(let numero=0;numero<=grausParaFaixa;numero++)if(!ctx.graus.some(g=>g.faixaId===faixaId&&g.numero===numero))graus.push({id:randomUUID(),faixaId,numero,situacao:'ativo',criadoEm:timestamp,atualizadoEm:timestamp});
  const row:RegraGraduacao={idadeMinima:input.idadeMinima,idadeMaxima:input.idadeMaxima,aulasPorGrau:input.aulasPorGrau,mesesPorGrau:null,mesesMinimosFaixa:0,grausParaFaixa,proximaFaixaId,id:anterior?.id??randomUUID(),faixaId,atualizadoEm:timestamp};
  return {row,graus};
}
export function planejarEvolucao(ctx:ContextoEvolucao,alunoId:string,autorId:string,input:EntradaEvolucao,timestamp:string) {
  const autor=ctx.usuarios.find(u=>u.id===autorId),aluno=ctx.alunos.find(a=>a.id===alunoId);
  if(!autor)throw new HttpError(403,'Acesso indisponível.');
  if(!aluno)throw new HttpError(404,'Aluno não encontrado.');
  if(aluno.situacao!=='ativo')throw new HttpError(409,'Ative o aluno antes de registrar a evolução.');
  if(input.tipo!=='solicitacao'&&!['admin','professor'].includes(autor.perfil))throw new HttpError(403,'Somente professores e administradores podem alterar a graduação.');
  if(input.tipo==='solicitacao'){if(['aluno','professor'].includes(autor.perfil)&&autor.alunoId!==alunoId)throw new HttpError(403,'Esta trajetória pertence a outro aluno.');if(!['aluno','professor','responsavel'].includes(autor.perfil))throw new HttpError(403,'Use o perfil do aluno para sinalizar.');assertAcessoPortal(aluno,ctx.vinculos,autor);}
  const antes=progressoGraduacao(ctx,alunoId),old=antes.estado;
  if(input.versao!==(old?.versao??0))throw new HttpError(409,'A graduação foi atualizada. Recarregue a ficha antes de continuar.');
  let novo={...aluno},estado=old,motivo='',novoGrau:GrauFaixa|null=null;
  if(input.tipo==='solicitacao'){
    if(antes.solicitacaoPendente)return {aluno:null,estado:null,evento:null,novoGrau:null};
    if(!antes.metaGrau?.apto&&!antes.metaFaixa?.apto)throw new HttpError(409,'Os requisitos ainda não foram atingidos.');
    motivo='Aluno solicitou revisão da graduação após atingir os critérios.';
  }else if(input.tipo==='ajuste'){
    const faixa=ctx.faixas.find(f=>f.id===input.faixaId);if(!faixa)throw new HttpError(404,'Faixa não encontrada.');
    let grauId=input.grauId;
    if(input.grauNumero!==undefined){
      const limite=limiteGrausFaixa(faixa);
      if(limite===null||input.grauNumero>limite)throw new HttpError(400,'O grau escolhido está fora do padrão desta faixa.');
      const existente=ctx.graus.find(g=>g.faixaId===faixa.id&&g.numero===input.grauNumero);
      if(!existente)novoGrau={id:randomUUID(),faixaId:faixa.id,numero:input.grauNumero,situacao:'ativo',criadoEm:timestamp,atualizadoEm:timestamp};
      grauId=existente?.id??novoGrau!.id;
    }
    const graus=novoGrau?[...ctx.graus,novoGrau]:ctx.graus;
    novo={...aluno,...graduacaoValida({faixa:faixa.nome,faixaId:faixa.id,grauId},ctx.faixas,graus,aluno,ctx.categorias)};
    estado={id:old?.id??randomUUID(),alunoId,faixaId:faixa.id,dataInicioFaixa:input.dataInicioFaixa,aulasAnteriores:input.aulasAnteriores,marcoAulas:old?.faixaId===faixa.id?old.marcoAulas:'[]',versao:(old?.versao??0)+1,atualizadoEm:timestamp};motivo=input.motivo;
  }else{
    if(!old||!antes.regra)throw new HttpError(409,'Configure as regras e o ponto de partida do aluno.');
    if(input.regraAssinatura!==assinaturaRegra(antes.regra))throw new HttpError(409,'As regras da academia mudaram. Recarregue antes de confirmar a promoção.');
    if(input.tipo==='grau'){
      if(!antes.metaGrau?.apto)throw new HttpError(409,'Os critérios para o próximo grau ainda não foram atingidos.');
      const grau=ctx.graus.find(g=>g.faixaId===old.faixaId&&g.numero===antes.proximoGrau&&g.situacao==='ativo')!;
      novo={...aluno,grauId:grau.id};estado={...old,versao:old.versao+1,atualizadoEm:timestamp};motivo='Próximo grau confirmado pelo mestre após cumprir os critérios.';
    }else{
      if(!antes.metaFaixa?.apto)throw new HttpError(409,'Os critérios para a próxima faixa ainda não foram atingidos.');
      const destino=ctx.faixas.find(f=>f.id===antes.regra!.proximaFaixaId)!;
      novo={...aluno,...graduacaoValida({faixa:destino.nome,faixaId:destino.id,grauId:ctx.graus.find(g=>g.faixaId===destino.id&&g.numero===0&&g.situacao==='ativo')?.id??null},ctx.faixas,ctx.graus,aluno,ctx.categorias)};
      // Presenças já utilizadas não contam novamente na faixa recém-concedida.
      estado={...old,faixaId:destino.id,dataInicioFaixa:today(),aulasAnteriores:0,marcoAulas:JSON.stringify(ctx.chamada.filter(p=>p.alunoId===alunoId&&Boolean(p.presente)).map(p=>p.aulaId)),versao:old.versao+1,atualizadoEm:timestamp};motivo='Nova faixa confirmada pelo mestre após cumprir os critérios.';
    }
  }
  const snapshot = old && (input.tipo === 'ajuste' || input.tipo === 'faixa')
    ? { ...antes.regra, estadoAnterior: { dataInicio: old.dataInicioFaixa, aulasConfirmadas: antes.aulasConfirmadas, aulasAnteriores: old.aulasAnteriores } }
    : antes.regra;
  const evento:EventoGraduacao={id:randomUUID(),alunoId,tipo:input.tipo,faixaAnterior:aluno.faixa,faixaNova:novo.faixa,faixaAnteriorId:ctx.faixas.find(f=>f.id===aluno.faixaId||f.nome===aluno.faixa)?.id??null,faixaNovaId:novo.faixaId??null,grauAnterior:antes.grauAtual,grauNovo:novoGrau?.numero??ctx.graus.find(g=>g.id===novo.grauId)?.numero??null,aulasConsideradas:antes.aulasTotal,motivo,autorId,versaoEstado:input.tipo==='solicitacao'?old!.versao:estado!.versao,regraSnapshot:snapshot?JSON.stringify(snapshot):null,criadoEm:timestamp};
  return {aluno:input.tipo==='solicitacao'?null:novo,estado:input.tipo==='solicitacao'?null:estado,evento,novoGrau};
}
