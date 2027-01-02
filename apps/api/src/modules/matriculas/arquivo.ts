import type {Aluno,EventoAcessoAluno} from '@tatame/shared';
export const tiposArquivo=['cadastro_arquivado','cadastro_restaurado'];
export function alunosComArquivo(alunos:Aluno[],eventos:EventoAcessoAluno[]){
 const estados=new Map<string,EventoAcessoAluno>();
 for(const e of eventos)if(tiposArquivo.includes(e.tipo)&&(!estados.has(e.alunoId)||estados.get(e.alunoId)!.criadoEm<e.criadoEm))estados.set(e.alunoId,e);
 return alunos.map(a=>({...a,arquivadoEm:estados.get(a.id)?.tipo==='cadastro_arquivado'?estados.get(a.id)!.criadoEm:null}));
}
