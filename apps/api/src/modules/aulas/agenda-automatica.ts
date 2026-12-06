import { randomUUID } from 'node:crypto';
import type { Aluno, AlunoTurma, Aula, AulaAlunoPrevisto, HorarioTurma, Turma } from '@tatame/shared';
import { today } from '../../domain.js';
import type { Repository } from '../../repository.js';

export const DIAS_AGENDA = 60;
export const MOTIVO_GRADE = 'Horário retirado da grade fixa.';
export type AulaAutomatica = Aula & { automatica: boolean | number };
export interface ContextoAgenda {
  turmas: Turma[]; horarios: HorarioTurma[]; vinculos: AlunoTurma[]; alunos: Aluno[];
  aulas: AulaAutomatica[]; protegidas: Set<string>;
}
export function fimAgenda(inicio: string) {
  const data = new Date(inicio + 'T12:00:00Z');
  data.setUTCDate(data.getUTCDate() + DIAS_AGENDA - 1);
  return data.toISOString().slice(0, 10);
}
export function planejarAgenda(contexto: ContextoAgenda, inicio: string, fim: string, timestamp: string) {
  const turmas = new Map(contexto.turmas.filter(t=>t.situacao==='ativo').map(t=>[t.id,t]));
  const horarios = new Map(contexto.horarios.filter(h=>turmas.has(h.turmaId)).map(h=>[h.id,h]));
  const existentes = new Map(contexto.aulas.filter(a=>a.origemHorarioId).map(a=>[`${a.origemHorarioId}:${a.dataAula}`,a]));
  const criar: { aula: Aula; alunos: AulaAlunoPrevisto[] }[] = [];
  const atualizar: {id:string; dados: Partial<Aula> & Pick<Aula,'titulo'|'professor'|'turmaNome'|'horaFim'|'cidade'>}[] = [];
  const cancelar: string[] = [];
  for (const aula of contexto.aulas) {
    if (!aula.automatica || aula.dataAula < inicio || contexto.protegidas.has(aula.id)) continue;
    if(aula.situacao==='cancelada' && aula.motivoCancelamento!==MOTIVO_GRADE)continue;
    const horario = horarios.get(aula.origemHorarioId ?? '');
    if (!horario) {if(aula.situacao==='agendada')cancelar.push(aula.id);}
    else {
      const turma=turmas.get(horario.turmaId)!;
      const dados={titulo:turma.nome,professor:turma.professor,turmaNome:turma.nome,horaFim:horario.horaFim,cidade:horario.cidade??null,...(aula.situacao==='cancelada'?{situacao:'agendada' as const,motivoCancelamento:null,canceladaEm:null}:{})};
      if (Object.entries(dados).some(([key,value])=>(aula as unknown as Record<string,unknown>)[key]!==value)) atualizar.push({id:aula.id,dados});
    }
  }
  const ativos = new Map(contexto.alunos.filter(a=>a.situacao==='ativo').map(a=>[a.id,a]));
  for (let dia=inicio;dia<=fim;) {
    const data=new Date(dia+'T12:00:00Z');
    for (const horario of horarios.values()) {
      if(horario.diaSemana!==data.getUTCDay() || existentes.has(`${horario.id}:${dia}`))continue;
      const turma=turmas.get(horario.turmaId)!;
      const aula:Aula={id:randomUUID(),titulo:turma.nome,professor:turma.professor,turmaId:turma.id,turmaNome:turma.nome,dataAula:dia,horaInicio:horario.horaInicio,horaFim:horario.horaFim,cidade:horario.cidade??null,origem:'grade',origemHorarioId:horario.id,situacao:'agendada',motivoCancelamento:null,canceladaEm:null,criadoEm:timestamp};
      const alunos=contexto.vinculos.filter(v=>v.turmaId===turma.id&&ativos.has(v.alunoId)).map(v=>({id:randomUUID(),aulaId:aula.id,alunoId:v.alunoId,nome:ativos.get(v.alunoId)!.nome}));
      criar.push({aula,alunos});
    }
    data.setUTCDate(data.getUTCDate()+1);dia=data.toISOString().slice(0,10);
  }
  return {criar,atualizar,cancelar};
}
export function sincronizadorAgenda(repo: Repository, habilitado=true) {
  return async () => {
    if (!habilitado) return;
    const inicio=today();
    await repo.sincronizarAgendaGrade(inicio,fimAgenda(inicio),new Date().toISOString());
  };
}
