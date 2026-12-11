export const DATA_MINIMA_AULAS = '1900-01-08';
export const DATA_MAXIMA_AULAS = '9999-12-24';

export function dataAulasPermitida(dia: string) {
  return dia >= DATA_MINIMA_AULAS && dia <= DATA_MAXIMA_AULAS;
}

export function deslocarDia(dia: string, quantidade: number) {
  const data = new Date(dia + 'T12:00:00Z');
  data.setUTCDate(data.getUTCDate() + quantidade);
  return data.toISOString().slice(0, 10);
}

/** Três datas de cada lado do dia selecionado, respeitando os limites. */
export function inicioDiasAulas(dia: string) {
  const inicio = deslocarDia(dia, -3);
  return inicio < DATA_MINIMA_AULAS ? DATA_MINIMA_AULAS :
    inicio > deslocarDia(DATA_MAXIMA_AULAS, -6) ? deslocarDia(DATA_MAXIMA_AULAS, -6) : inicio;
}

export function moverDiasAulas(dia: string, direcao: -1 | 1) {
  const proximoDia = deslocarDia(dia, direcao);
  if (!dataAulasPermitida(proximoDia)) return null;
  return {dia:proximoDia,inicio:inicioDiasAulas(proximoDia)};
}
