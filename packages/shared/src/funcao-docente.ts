import {faixaPadrao} from './faixas.js';
import type {Aluno,FaixaGraduacao} from './index.js';

export type FuncaoDocente='instrutor'|'professor';
/** Usa a faixa cadastrada, nunca uma busca por palavras ou pela cor da imagem. */
export function funcaoDocenteFaixa(aluno:Pick<Aluno,'faixa'|'faixaId'>,faixas:readonly FaixaGraduacao[]):FuncaoDocente|null{
  const registro=aluno.faixaId?faixas.find(f=>f.id===aluno.faixaId):undefined;
  const padrao=faixaPadrao(registro?.nome??aluno.faixa);
  const base=padrao&&'base'in padrao?padrao.base:padrao?.nome;
  return base==='Preta'?'professor':base==='Roxa'||base==='Marrom'?'instrutor':null;
}
