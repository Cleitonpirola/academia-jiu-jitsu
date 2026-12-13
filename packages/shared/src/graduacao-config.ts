import { limiteGrausRegistro } from './faixas.js';
import type { CategoriaGraduacao, FaixaGraduacao } from './index.js';

// Undefined identifica dados legados; null é uma escolha explícita (sem limite).
export const limiteGrausFaixa = (faixa: FaixaGraduacao) => faixa.limiteGraus === undefined
  ? limiteGrausRegistro(faixa.nome) : faixa.limiteGraus;
export const intervaloIdades = (min:number|null|undefined, max:number|null|undefined) =>
  min == null && max == null ? 'Todas as idades' : max == null ? `${min ?? 0} anos ou mais`
    : min == null ? `Até ${max} anos` : `${min} a ${max} anos`;
export const dentroIdades = (idade:number, intervalo:{idadeMinima?:number|null;idadeMaxima?:number|null}) =>
  idade >= (intervalo.idadeMinima ?? 0) && idade <= (intervalo.idadeMaxima ?? 150);
export const gruposGraduacao = <F extends FaixaGraduacao>(faixas:F[], categorias:CategoriaGraduacao[]) => [
  ...categorias.map(c=>({id:c.id,nome:c.nome,faixas:faixas.filter(f=>f.categoriaId===c.id)})),
  {id:'sem-categoria',nome:'Sem categoria · cadastros anteriores',faixas:faixas.filter(f=>!f.categoriaId)},
];
