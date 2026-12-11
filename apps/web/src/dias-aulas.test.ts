import {it} from 'node:test';
import assert from 'node:assert/strict';
import {DATA_MINIMA_AULAS,DATA_MAXIMA_AULAS,deslocarDia,inicioDiasAulas,moverDiasAulas} from './dias-aulas';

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

it('qualquer data escolhida ocupa o quarto cartão, com três dias anteriores e três seguintes',()=>{
  for(const dia of ['2026-12-13','2026-12-07','2026-12-20','2027-01-01']){
    const inicio=inicioDiasAulas(dia);
    assert.equal(deslocarDia(inicio,3),dia);
    assert.equal(deslocarDia(inicio,6),deslocarDia(dia,3));
  }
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
