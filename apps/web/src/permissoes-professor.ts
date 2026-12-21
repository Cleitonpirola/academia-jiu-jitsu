import type {UsuarioView} from '@tatame/shared';
import type {Resource} from './data';
export const paginasProfessor=['aulas','turmas','presencas','graduandos','alunos'] as const;
export const recursosProfessor:readonly Resource[]=['alunos','aulas','turmas'];
export const paginaPermitida=(perfil:UsuarioView['perfil'],pagina:string)=>perfil==='admin'||(perfil==='professor'&&(paginasProfessor as readonly string[]).includes(pagina));
