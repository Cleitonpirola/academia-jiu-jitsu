import {it} from 'node:test';
import assert from 'node:assert/strict';
import {DATA_MINIMA_AULAS,DATA_MAXIMA_AULAS,calendarioDoMes,deslocarDia,inicioAposSelecao,inicioDiasAulas,moverDiasAulas} from './dias-aulas';

it('setas avançam um dia e mantêm o destaque no centro, inclusive na virada da semana',()=>{
  let dia='2026-12-11',inicio=inicioDiasAulas(dia);
  assert.equal(inicio,'2026-12-08');
  for(let i=0;i<10;i++){
    const proximo:{dia:string;inicio:string}=moverDiasAulas(dia,1)!;
    assert.equal(proximo.dia,deslocarDia(dia,1));
    assert.equal(proximo.inicio,deslocarDia(inicio,1));
    assert.equal(deslocarDia(proximo.inicio,3),proximo.dia);
    ({dia,inicio}=proximo);
  }
  for(let i=0;i<10;i++)({dia,inicio}=moverDiasAulas(dia,-1)!);
  assert.equal(dia,'2026-12-11');assert.equal(inicio,'2026-12-08');
});

it('uma janela nova começa com três datas de cada lado da seleção',()=>{
  for(const dia of ['2026-12-13','2026-12-07','2026-12-20','2027-01-01']){
    const inicio=inicioDiasAulas(dia);
    assert.equal(deslocarDia(inicio,3),dia);
    assert.equal(deslocarDia(inicio,6),deslocarDia(dia,3));
  }
});

it('selecionar uma data visível mantém todos os cartões no mesmo lugar', () => {
  const inicio = '2026-12-08';
  for (const dia of [inicio, '2026-12-09', '2026-12-13', '2026-12-14']) {
    assert.equal(inicioAposSelecao(inicio, dia), inicio);
  }
  assert.equal(inicioAposSelecao(inicio, '2027-01-01'), '2026-12-29');
});

it('setas deslocam um dia e mantêm a seleção na posição escolhida, inclusive entre meses', () => {
  const inicio = '2026-12-27';
  const dia = '2027-01-02';
  const proximo = moverDiasAulas(dia, 1, inicio)!;
  assert.deepEqual(proximo, { dia: '2027-01-03', inicio: '2026-12-28' });
  assert.equal(deslocarDia(proximo.inicio, 6), proximo.dia);
  assert.deepEqual(moverDiasAulas(proximo.dia, -1, proximo.inicio), { dia, inicio });
  assert.deepEqual(moverDiasAulas(DATA_MINIMA_AULAS, 1, DATA_MINIMA_AULAS), {
    dia: deslocarDia(DATA_MINIMA_AULAS, 1), inicio: deslocarDia(DATA_MINIMA_AULAS, 1),
  });
});

it('navegação diária atravessa mês, ano e ano bissexto sem depender do fuso local',()=>{
  assert.equal(deslocarDia('2026-12-31',1),'2027-01-01');
  assert.equal(deslocarDia('2027-01-01',-1),'2026-12-31');
  assert.equal(deslocarDia('2028-02-28',1),'2028-02-29');
  assert.equal(deslocarDia('2028-02-29',1),'2028-03-01');
  assert.equal(deslocarDia('2026-10-25',1),'2026-10-26');
});

it('limites não deixam selecionar datas ou montar uma janela fora do intervalo permitido',()=>{
  assert.equal(moverDiasAulas(DATA_MINIMA_AULAS,-1),null);
  const fim=inicioDiasAulas(DATA_MAXIMA_AULAS);
  assert.equal(deslocarDia(fim,6),DATA_MAXIMA_AULAS);
  assert.equal(moverDiasAulas(DATA_MAXIMA_AULAS,1),null);
  assert.equal(moverDiasAulas(deslocarDia(DATA_MAXIMA_AULAS,-1),1)!.inicio,fim);
  assert.equal(moverDiasAulas(deslocarDia(DATA_MINIMA_AULAS,1),-1)!.inicio,DATA_MINIMA_AULAS);
});

it('calendário mensal alinha domingo a sábado, inclui fevereiro bissexto e preserva os limites',()=>{
 const janeiro=calendarioDoMes('2027-01');assert.deepEqual(janeiro.slice(0,5),Array(5).fill(null));assert.equal(janeiro[5],'2027-01-01');assert.equal(janeiro.at(-1),'2027-01-31');
 const fevereiro=calendarioDoMes('2028-02');assert.equal(fevereiro.filter(Boolean).length,29);assert.equal(fevereiro.at(-1),'2028-02-29');
 assert.equal(calendarioDoMes('2027-02').filter(Boolean).length,28);
 assert.equal(calendarioDoMes('1900-01').filter(Boolean)[0],'1900-01-01');assert.equal(calendarioDoMes('9999-12').at(-1),'9999-12-31');
});
