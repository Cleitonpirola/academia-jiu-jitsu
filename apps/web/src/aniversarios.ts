import type { Aluno } from '@tatame/shared';

export function aniversariantesDoDia(alunos: readonly Aluno[], dia: string): Aluno[] {
  return alunos.filter(aluno => aluno.situacao === 'ativo' && aluno.dataNascimento.slice(5) === dia.slice(5) && aluno.dataNascimento <= dia)
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

export const mensagemAniversarioPadrao = 'Parabéns pelo seu aniversário, {nome}! Que este novo ciclo traga saúde, alegria e muitas conquistas dentro e fora do tatame. Oss!';

export function mensagemAniversario(nome: string, modelo?: string | null): string {
  const primeiroNome = nome.trim().split(/\s+/)[0] || 'aluno';
  return (modelo?.trim() || mensagemAniversarioPadrao).replaceAll('{nome}', () => primeiroNome);
}
