import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { EventoGraduacao, EstadoGraduacao, RegistroHistoricoFaixa } from '@tatame/shared';
import { historicoGraduacao } from './historico-graduacao';
const evento=(tipo:EventoGraduacao['tipo'],grauNovo:number|null,criadoEm='2026-12-22T12:00:00Z'):EventoGraduacao=>({id:tipo+criadoEm,alunoId:'aluno',tipo,faixaAnterior:'Branca',faixaNova:'Azul',grauAnterior:0,grauNovo,aulasConsideradas:0,motivo:'Teste',autorId:'professor',versaoEstado:1,regraSnapshot:null,criadoEm});
const estado=(dataInicioFaixa:string):EstadoGraduacao=>({id:'estado',alunoId:'aluno',faixaId:'azul',dataInicioFaixa,aulasAnteriores:5,marcoAulas:'[]',versao:1,atualizadoEm:'2027-01-01'});
const dados={faixa:'Azul',grauAtual:2,historico:[] as EventoGraduacao[]};
it('mostra início pela data real informada e não transforma ajustes em graus recebidos',()=>{
 const registros=historicoGraduacao({...dados,estado:estado('2025-03-05'),historico:[evento('ajuste',2),evento('ajuste',2,'2027-01-01T12:00:00Z')]});
 assert.deepEqual(registros,[{id:'inicio-atual',tipo:'inicio',faixa:'Azul',grau:null,data:'2025-03-05'}]);
});
it('ordena início, faixas e graus por data, sem alterar eventos nem incluir solicitações',()=>{
 const eventos=[evento('faixa',0,'2025-01-01T12:00:00Z'),evento('grau',1,'2025-03-01T12:00:00Z'),evento('grau',2,'2025-06-01T12:00:00Z'),evento('solicitacao',2)];
 const copia=structuredClone(eventos);
 const r=historicoGraduacao({...dados,estado:estado('2025-01-01'),historico:eventos});
 assert.deepEqual(r.map(x=>[x.tipo,x.grau,x.data]),[['grau',2,'2025-06-01'],['grau',1,'2025-03-01'],['faixa',0,'2025-01-01']]);
 assert.deepEqual(eventos,copia);
});
it('não inventa data de concessão para grau ou faixa legados',()=>{
 assert.deepEqual(historicoGraduacao(dados),[]);
 assert.deepEqual(historicoGraduacao({...dados,historico:[evento('ajuste',2)]}),[]);
});
it('recupera o começo da faixa anterior e não inclui aulas ou ajustes na linha do tempo',()=>{
 const anterior:RegistroHistoricoFaixa={eventoId:'ajuste',tipo:'ajuste',faixa:'Branca',grau:1,registradoEm:'2025-01-01T12:00:00Z',aulasTotal:75,dataInicio:'2024-01-10',aulasConfirmadas:25,aulasAnteriores:50};
 const r=historicoGraduacao({...dados,estado:estado('2025-01-01'),historico:[evento('faixa',0,'2025-01-01T12:00:00Z')],historicoFaixas:[anterior,{...anterior,eventoId:'outro',registradoEm:'2026-01-01T12:00:00Z'}]});
 assert.deepEqual(r.map(x=>[x.tipo,x.faixa,x.data]),[['faixa','Azul','2025-01-01'],['inicio','Branca','2024-01-10']]);
});
it('converte a data da promoção para São Paulo sem deslocar datas civis de início',()=>{
 const r=historicoGraduacao({...dados,estado:estado('2025-01-01'),historico:[evento('grau',1,'2025-06-02T01:00:00Z')]});
 assert.equal(r[0].data,'2025-06-01');assert.equal(r[1].data,'2025-01-01');
});
it('preserva duas concessões registradas no mesmo dia',()=>{
 const r=historicoGraduacao({...dados,historico:[{...evento('grau',1,'2025-06-01T12:00:00Z'),id:'z'},{...evento('grau',2,'2025-06-01T13:00:00Z'),id:'a'}]});
 assert.equal(r.length,2);assert.deepEqual(r.map(x=>x.grau),[2,1]);
});
