import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { EventoGraduacao } from '@tatame/shared';
import { historicoGraduacao } from './historico-graduacao';

const evento=(tipo:EventoGraduacao['tipo'],grauNovo:number|null,criadoEm='2026-12-22T12:00:00Z'):EventoGraduacao=>({
  id:tipo+criadoEm,alunoId:'aluno',tipo,faixaAnterior:'Roxa',faixaNova:'Roxa',
  grauAnterior:0,grauNovo,aulasConsideradas:0,motivo:'Registro de teste',autorId:'professor',
  versaoEstado:1,regraSnapshot:null,criadoEm,
});

it('inclui o primeiro grau cadastrado por ajuste sem tratá-lo como promoção',()=>{
  const registros=historicoGraduacao({faixa:'Roxa',grauAtual:1,historico:[evento('ajuste',1)]});
  assert.equal(registros.length,1);
  assert.deepEqual(registros[0],{id:evento('ajuste',1).id,faixa:'Roxa',grau:1,tipo:'ajuste',registradoEm:'2026-12-22T12:00:00Z'});
});

it('mostra graduação legada sem fabricar graus recebidos ou data de concessão',()=>{
  const registros=historicoGraduacao({faixa:'Roxa',grauAtual:1,historico:[]});
  assert.equal(registros.length,1);
  assert.equal(registros[0].grau,1);
  assert.equal(registros[0].tipo,'cadastro');
  assert.equal(registros[0].registradoEm,null);
  assert.equal(historicoGraduacao({faixa:'Branca',grauAtual:null,historico:[]})[0].grau,null);
});

it('preserva promoções e ajustes em ordem, exclui solicitações e não altera os eventos',()=>{
  const eventos=[evento('faixa',0,'2026-12-01T12:00:00Z'),evento('grau',1),evento('solicitacao',1,'2026-12-24T12:00:00Z')];
  const copia=structuredClone(eventos);
  const registros=historicoGraduacao({faixa:'Roxa',grauAtual:1,historico:eventos});
  assert.deepEqual(registros.map(r=>r.tipo),['grau','faixa']);
  assert.deepEqual(eventos,copia);
});

it('mantém o histórico anterior quando a graduação atual não possui evento correspondente',()=>{
  const registros=historicoGraduacao({faixa:'Marrom',grauAtual:0,historico:[evento('grau',1)]});
  assert.equal(registros[0].tipo,'cadastro');
  assert.equal(registros[0].faixa,'Marrom');
  assert.equal(registros[1].tipo,'grau');
});
