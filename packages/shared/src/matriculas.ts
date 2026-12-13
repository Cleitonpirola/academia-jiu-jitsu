export interface EventoMatricula {
  id: string;
  alunoId: string | null;
  referenciaAluno: string;
  tipo: 'trancamento' | 'reativacao';
  dataEvento: string;
  criadoEm: string;
}

export interface MovimentoMensal {
  mes: string;
  entradas: number;
  trancamentos: number;
  reativacoes: number;
}

export interface ResumoMatriculas {
  ano: number;
  meses: MovimentoMensal[];
  totais: Pick<MovimentoMensal, 'entradas' | 'trancamentos' | 'reativacoes'>;
  trancadasAtualmente: number;
  trancadasSemData: number;
}
