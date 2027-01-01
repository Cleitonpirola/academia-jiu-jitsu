import type { Aluno, Aula, AulaProfessor, ParticipanteTreino } from '@tatame/shared';
import type { Usuario } from '../auth/models.js';

const chave = (nome: string) => nome.trim().replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR');
export function professoresDaAgenda(registros: AulaProfessor[], usuarios: Usuario[], alunos: Aluno[]) {
  const nomes = new Map<string, Set<string>>();
  const porAluno = new Map(alunos.map(a => [a.id, a]));
  for (const usuario of usuarios) {
    if (usuario.perfil !== 'professor' || usuario.desativadoEm) continue;
    const aluno = usuario.alunoId ? porAluno.get(usuario.alunoId) : null;
    if (usuario.alunoId && (!aluno || aluno.situacao !== 'ativo')) continue;
    for (const nome of new Set([usuario.nome, ...(aluno ? [aluno.nome] : [])])) {
      const key = chave(nome), ids = nomes.get(key) ?? new Set<string>();
      ids.add(usuario.id); nomes.set(key, ids);
    }
  }
  const porAula = new Map<string, AulaProfessor[]>();
  for (const item of registros) { const lista = porAula.get(item.aulaId) ?? []; lista.push(item); porAula.set(item.aulaId, lista); }
  return (aula: Aula): ParticipanteTreino[] => {
    const lista = porAula.get(aula.id);
    return (lista?.length ? [...lista].sort((a,b) => a.ordem-b.ordem).map(p => p.nome) : [aula.professor]).map(nome => {
      const ids = nomes.get(chave(nome)), id = ids?.size === 1 ? [...ids][0] : null;
      return {nome, fotoUrl: id ? `/api/equipe/professores/${encodeURIComponent(id)}/foto` : null};
    });
  };
}
