import type {FuncaoDocente} from '@tatame/shared';
import {SelecionarAluno} from './SelecionarAluno';

export type CandidatoEquipe={id:string;nome:string;funcao:FuncaoDocente};
export function SelecionarAlunoEquipe({candidatos,...props}:{candidatos:CandidatoEquipe[];value:string;onChange:(id:string)=>void;disabled?:boolean}){
  return <SelecionarAluno {...props} candidatos={candidatos.map(aluno=>({id:aluno.id,nome:aluno.nome,descricao:aluno.funcao==='instrutor'?'Instrutor':'Professor'}))}/>;
}
