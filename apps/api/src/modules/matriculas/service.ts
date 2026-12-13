import { randomUUID } from 'node:crypto';
import type { Aluno, EventoMatricula, ResumoMatriculas } from '@tatame/shared';
import { isDate } from '../../domain.js';

/** A data civil da mudança é a de São Paulo, mesmo quando já virou o dia em UTC. */
export function planejarEventoMatricula(anterior: Pick<Aluno, 'situacao'> | null | undefined, aluno: Pick<Aluno, 'id' | 'situacao'>, timestamp: string): EventoMatricula | null {
  if (anterior?.situacao === aluno.situacao || (!anterior && aluno.situacao === 'ativo')) return null;
  return {
    id: randomUUID(), alunoId: aluno.id, referenciaAluno: aluno.id,
    tipo: aluno.situacao === 'inativo' ? 'trancamento' : 'reativacao',
    dataEvento: new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date(timestamp)),
    criadoEm: timestamp,
  };
}

export function resumirMatriculas(ano: number, alunos: Pick<Aluno, 'id' | 'dataMatricula' | 'situacao'>[], eventos: Pick<EventoMatricula, 'referenciaAluno' | 'tipo' | 'dataEvento'>[], hoje: string): ResumoMatriculas {
  const meses = Array.from({ length: 12 }, (_, index) => ({
    mes: `${ano}-${String(index + 1).padStart(2, '0')}`, entradas: 0, trancamentos: 0, reativacoes: 0,
  }));
  const noAno = (data: string) => isDate(data) && data.startsWith(`${ano}-`) && data <= hoje;
  for (const aluno of alunos) {
    if (noAno(aluno.dataMatricula)) meses[Number(aluno.dataMatricula.slice(5, 7)) - 1].entradas++;
  }
  const trancamentos = new Set<string>(), reativacoes = new Set<string>();
  const unicosMes = new Set<string>();
  const comDataTrancamento = new Set<string>();
  for (const evento of eventos) {
    if (!isDate(evento.dataEvento) || evento.dataEvento > hoje) continue;
    if (evento.tipo === 'trancamento') comDataTrancamento.add(evento.referenciaAluno);
    if (!noAno(evento.dataEvento)) continue;
    const mes = evento.dataEvento.slice(0, 7);
    const chave = `${evento.tipo}:${mes}:${evento.referenciaAluno}`;
    (evento.tipo === 'trancamento' ? trancamentos : reativacoes).add(evento.referenciaAluno);
    if (unicosMes.has(chave)) continue;
    unicosMes.add(chave);
    meses[Number(evento.dataEvento.slice(5, 7)) - 1][evento.tipo === 'trancamento' ? 'trancamentos' : 'reativacoes']++;
  }
  const trancados = alunos.filter(aluno => aluno.situacao === 'inativo');
  return {
    ano, meses,
    totais: { entradas: meses.reduce((total, mes) => total + mes.entradas, 0), trancamentos: trancamentos.size, reativacoes: reativacoes.size },
    trancadasAtualmente: trancados.length,
    trancadasSemData: trancados.filter(aluno => !comDataTrancamento.has(aluno.id)).length,
  };
}
