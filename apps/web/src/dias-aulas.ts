export const DATA_MINIMA_AULAS = '1900-01-08';
export const DATA_MAXIMA_AULAS = '9999-12-24';
export const DIAS_VISIVEIS = 7;

export function dataAulasPermitida(dia: string) {
  return dia >= DATA_MINIMA_AULAS && dia <= DATA_MAXIMA_AULAS;
}

export function deslocarDia(dia: string, quantidade: number) {
  const data = new Date(dia + 'T12:00:00Z');
  data.setUTCDate(data.getUTCDate() + quantidade);
  return data.toISOString().slice(0, 10);
}

const ultimoInicio = deslocarDia(DATA_MAXIMA_AULAS, 1 - DIAS_VISIVEIS);

function limitarInicio(inicio: string) {
  if (inicio < DATA_MINIMA_AULAS) return DATA_MINIMA_AULAS;
  return inicio > ultimoInicio ? ultimoInicio : inicio;
}

export function inicioDiasAulas(dia: string) {
  return limitarInicio(deslocarDia(dia, -Math.floor(DIAS_VISIVEIS / 2)));
}

export function inicioAposSelecao(inicio: string, dia: string) {
  const fim = deslocarDia(inicio, DIAS_VISIVEIS - 1);
  return dia >= inicio && dia <= fim ? inicio : inicioDiasAulas(dia);
}

export function moverDiasAulas(dia: string, direcao: -1 | 1, inicio = inicioDiasAulas(dia)) {
  const proximoDia = deslocarDia(dia, direcao);
  if (!dataAulasPermitida(proximoDia)) return null;
  return { dia: proximoDia, inicio: limitarInicio(deslocarDia(inicio, direcao)) };
}

export function calendarioDoMes(mes:string):(string|null)[]{
 const primeiro=new Date(mes+'-01T12:00:00Z');
 const seguinte=new Date(primeiro);seguinte.setUTCMonth(seguinte.getUTCMonth()+1);seguinte.setUTCDate(0);
 return [...Array<string|null>(primeiro.getUTCDay()).fill(null),...Array.from({length:seguinte.getUTCDate()},(_,i)=>mes+'-'+String(i+1).padStart(2,'0'))];
}
