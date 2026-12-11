import { z } from 'zod';
import { limiteGrausFaixa } from '@tatame/shared';
import type { Aluno, FaixaGraduacao, GrauFaixa, CategoriaGraduacao, RegraGraduacao, EstadoGraduacao, EventoGraduacao } from '@tatame/shared';
import { HttpError } from '../../http-error.js';

export const chaveFaixa=(nome:string)=>nome.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ').toLowerCase();
export const faixaSchema=z.object({nome:z.string().trim().min(2).max(80),cor:z.string().regex(/^#[0-9a-fA-F]{6}$/,'Escolha uma cor válida.').transform(v=>v.toUpperCase()),ordem:z.number().int().min(0).max(9999).optional(),situacao:z.enum(['ativo','inativo']),categoriaId:z.string().uuid().nullable().optional(),limiteGraus:z.number().int().min(0).max(99).nullable().optional(),padraoVisual:z.enum(['lisa','listra','blocos']).optional(),corDetalhe:z.string().regex(/^#[0-9a-fA-F]{6}$/,'Escolha uma cor de detalhe válida.').transform(v=>v.toUpperCase()).optional()}).strict().refine(v=>!v.padraoVisual||v.padraoVisual==='lisa'||Boolean(v.corDetalhe),{message:'Escolha a cor do detalhe.',path:['corDetalhe']});
const idade=z.number().int().min(0).max(150).nullable();
export const categoriaSchema=z.object({nome:z.string().trim().min(2).max(80),idadeMinima:idade,idadeMaxima:idade,ordem:z.number().int().min(0).max(9999).optional(),situacao:z.enum(['ativo','inativo'])}).strict().refine(v=>v.idadeMinima===null||v.idadeMaxima===null||v.idadeMinima<=v.idadeMaxima,'A idade inicial deve ser menor ou igual à final.');
export const grauSchema=z.object({numero:z.number().int().min(0).max(99),situacao:z.enum(['ativo','inativo'])}).strict();
export function graduacaoValida(input:Pick<Aluno,'faixa'|'faixaId'|'grauId'>,faixas:FaixaGraduacao[],graus:GrauFaixa[],atual?:Aluno|null,categorias:CategoriaGraduacao[]=[]){
  const faixa=input.faixaId?faixas.find(f=>f.id===input.faixaId):faixas.find(f=>f.nome===input.faixa);
  if(!faixa||faixa.nome!==input.faixa)throw new HttpError(400,'Selecione uma faixa cadastrada.');
  const manteveFaixa=Boolean(atual&&(atual.faixaId===faixa.id||atual.faixa===faixa.nome));
  if(!manteveFaixa&&categorias.some(c=>c.id===faixa.categoriaId&&c.situacao!=='ativo'))throw new HttpError(409,'Esta categoria está inativa para novas atribuições.');
  if(faixa.situacao!=='ativo'&&!manteveFaixa)throw new HttpError(409,'Esta faixa está inativa para novas atribuições.');
  const grauId=input.grauId===undefined?(manteveFaixa?atual?.grauId??null:null):input.grauId;
  const grau=grauId?graus.find(g=>g.id===grauId):null;
  if(grauId&&(!grau||grau.faixaId!==faixa.id))throw new HttpError(400,'O grau escolhido não pertence a esta faixa.');
  const limite=limiteGrausFaixa(faixa);
  if(grau&&limite!==null&&grau.numero>limite&&atual?.grauId!==grau.id)throw new HttpError(400,`Esta faixa permite até o ${limite}º grau.`);
  if(grau&&grau.situacao!=='ativo'&&atual?.grauId!==grau.id)throw new HttpError(409,'Este grau está inativo para novas atribuições.');
  return {faixa:faixa.nome,faixaId:faixa.id,grauId};
}
export type AcaoGraduacao={tipo:'categoria';row:CategoriaGraduacao;create:boolean}|{tipo:'faixa';row:FaixaGraduacao;create:boolean}|{tipo:'grau';row:GrauFaixa;create:boolean}|{tipo:'excluir';tabela:'FaixaGraduacao'|'GrauFaixa'|'CategoriaGraduacao'|'RegraGraduacao';id:string};
export function ordenarCadastro(acao:AcaoGraduacao,faixas:FaixaGraduacao[],categorias:CategoriaGraduacao[]):AcaoGraduacao {
  if(acao.tipo!=='categoria'&&acao.tipo!=='faixa')return acao;
  const atual=acao.tipo==='categoria'?categorias.find(c=>c.id===acao.row.id):faixas.find(f=>f.id===acao.row.id);
  const faixaAtual=acao.tipo==='faixa'?faixas.find(f=>f.id===acao.row.id):undefined;
  const mudouCategoria=acao.tipo==='faixa'&&faixaAtual&&(faixaAtual.categoriaId??null)!==(acao.row.categoriaId??null);
  if(!acao.create&&!mudouCategoria){
    if(!atual)return acao;
    if(acao.tipo==='categoria')return {...acao,row:{...acao.row,ordem:atual.ordem}};
    return {...acao,row:{...acao.row,ordem:atual.ordem}};
  }
  const grupo=acao.tipo==='categoria'?categorias:faixas.filter(f=>(f.categoriaId??null)===(acao.row.categoriaId??null));
  const ordem=grupo.reduce((max,row)=>Math.max(max,row.ordem),0)+1;
  if(ordem>9999)throw new HttpError(409,'O limite de cadastros neste grupo foi atingido.');
  if(acao.tipo==='categoria')return {...acao,row:{...acao.row,ordem}};
  return {...acao,row:{...acao.row,ordem}};
}
export function validarCatalogo(acao:AcaoGraduacao,faixas:FaixaGraduacao[],graus:GrauFaixa[],alunos:Aluno[],categorias:CategoriaGraduacao[]=[],regras:RegraGraduacao[]=[],estados:EstadoGraduacao[]=[],eventos:EventoGraduacao[]=[]):FaixaGraduacao|undefined{
  if(acao.tipo==='categoria'){
    if(!acao.create&&!categorias.some(c=>c.id===acao.row.id))throw new HttpError(404,'Categoria não encontrada.');
    if(categorias.some(c=>c.id!==acao.row.id&&c.chave===acao.row.chave))throw new HttpError(409,'Já existe uma categoria com esse nome.');
    const ids=new Set(faixas.filter(f=>f.categoriaId===acao.row.id).map(f=>f.id));
    if(regras.some(r=>ids.has(r.faixaId)&&r.idadeMinima!=null&&(r.idadeMinima<(acao.row.idadeMinima??0)||(r.idadeMaxima??150)>(acao.row.idadeMaxima??150))))throw new HttpError(409,'Existem regras por idade fora desse intervalo. Ajuste as regras antes de alterar a categoria.');
    return;
  }
  if(acao.tipo==='faixa'){
    const old=faixas.find(f=>f.id===acao.row.id);if(!acao.create&&!old)throw new HttpError(404,'Faixa não encontrada.');
    if(faixas.some(f=>f.id!==acao.row.id&&chaveFaixa(f.nome)===acao.row.chave))throw new HttpError(409,'Já existe uma faixa com esse nome.');
    const categoria=categorias.find(c=>c.id===acao.row.categoriaId);
    if(acao.row.categoriaId&&(!categoria||categoria.situacao!=='ativo'&&old?.categoriaId!==categoria.id))throw new HttpError(409,'Selecione uma categoria ativa.');
    if(regras.some(r=>r.faixaId===acao.row.id&&r.idadeMinima!=null&&(r.idadeMinima<(categoria?.idadeMinima??0)||(r.idadeMaxima??150)>(categoria?.idadeMaxima??150))))throw new HttpError(409,'As regras por idade não cabem na categoria escolhida.');
    const limite=limiteGrausFaixa(acao.row);
    if(limite!==null&&(graus.some(g=>g.faixaId===acao.row.id&&g.numero>limite)||regras.some(r=>r.faixaId===acao.row.id&&r.grausParaFaixa>limite)))throw new HttpError(409,'O limite é menor que os graus ou regras existentes. Preserve-os ou ajuste os cadastros antes.');
    return old;
  }
  if(acao.tipo==='grau'){
    const faixa=faixas.find(f=>f.id===acao.row.faixaId),old=graus.find(g=>g.id===acao.row.id);
    if(!faixa)throw new HttpError(404,'Faixa não encontrada.');
    if(acao.create&&faixa.situacao!=='ativo')throw new HttpError(409,'Ative a faixa antes de cadastrar graus.');
    if(!acao.create&&(!old||old.faixaId!==faixa.id))throw new HttpError(404,'Grau não encontrado nesta faixa.');
    const limite=limiteGrausFaixa(faixa);
    if(limite!==null&&acao.row.numero>limite&&(acao.create||old?.numero!==acao.row.numero))throw new HttpError(400,`Esta faixa permite até o ${limite}º grau.`);
    if(old&&old.numero!==acao.row.numero&&alunos.some(a=>a.grauId===old.id))throw new HttpError(409,'Este grau está atribuído a alunos. Cadastre outro grau para preservar o histórico.');
    if(graus.some(g=>g.id!==acao.row.id&&g.faixaId===faixa.id&&g.numero===acao.row.numero))throw new HttpError(409,'Este grau já está cadastrado nesta faixa.');
    return;
  }
  const old=acao.tabela==='CategoriaGraduacao'?categorias.find(c=>c.id===acao.id):acao.tabela==='RegraGraduacao'?regras.find(r=>r.id===acao.id):acao.tabela==='FaixaGraduacao'?faixas.find(f=>f.id===acao.id):graus.find(g=>g.id===acao.id);
  if(!old)throw new HttpError(404,'Cadastro não encontrado.');
  if(acao.tabela==='CategoriaGraduacao'){
    if(faixas.some(f=>f.categoriaId===old.id))throw new HttpError(409,'Esta categoria possui faixas. Mova-as para outra categoria ou inative a categoria.');
    return;
  }
  if(acao.tabela==='RegraGraduacao')return;
  if(acao.tabela==='FaixaGraduacao'){
    if(alunos.some(a=>a.faixaId===old.id||a.faixa===(old as FaixaGraduacao).nome)||estados.some(e=>e.faixaId===old.id)||eventos.some(e=>e.faixaAnteriorId===old.id||e.faixaNovaId===old.id||e.faixaAnterior===(old as FaixaGraduacao).nome||e.faixaNova===(old as FaixaGraduacao).nome)||regras.some(r=>r.proximaFaixaId===old.id))throw new HttpError(409,'Esta faixa possui alunos, histórico ou regras vinculados. Inative-a para preservar essas informações.');
  }else if(alunos.some(a=>a.grauId===old.id))throw new HttpError(409,'Este grau possui alunos vinculados. Inative-o para preservar os vínculos.');
}
