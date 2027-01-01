import {lerPermissoesInstrutor,type UsuarioView} from '@tatame/shared';
import type {Resource} from './data';
export const instrutorNoPortal=(usuario:UsuarioView)=>usuario.perfil==='professor'&&usuario.funcaoDocente==='instrutor'&&Boolean(usuario.alunoId);
export const paginasProfessor=['aulas','turmas','presencas','graduandos','alunos'] as const;
export const recursosProfessor:readonly Resource[]=['alunos','aulas','turmas'];
export const paginaPermitida=(acesso:UsuarioView|UsuarioView['perfil'],pagina:string)=>{
  const usuario=typeof acesso==='string'?{perfil:acesso}:acesso;
  if(usuario.perfil==='admin')return true;
  if(usuario.perfil!=='professor')return false;
  if(!('funcaoDocente' in usuario)||usuario.funcaoDocente!=='instrutor')return (paginasProfessor as readonly string[]).includes(pagina);
  const permissoes=lerPermissoesInstrutor(usuario.permissoesInstrutor);
  return pagina==='presencas'||pagina==='alunos'&&permissoes.alunos||pagina==='graduandos'&&permissoes.graduacoes||['aulas','turmas'].includes(pagina)&&permissoes.treinos;
};
export const recursosDoProfessor=(usuario:UsuarioView):readonly Resource[]=>usuario.funcaoDocente!=='instrutor'?recursosProfessor:
  ['aulas',...(lerPermissoesInstrutor(usuario.permissoesInstrutor).alunos?['alunos' as const]:[]),...(lerPermissoesInstrutor(usuario.permissoesInstrutor).treinos?['turmas' as const]:[])];
