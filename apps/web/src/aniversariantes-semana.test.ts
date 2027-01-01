import assert from 'node:assert/strict';
import {test} from 'node:test';
import {listarAniversariantes,semanaAniversariantes} from '@tatame/shared';
const aluno=(id:string,nascimento:string,situacao='ativo')=>({id,nome:id,dataNascimento:nascimento,situacao});
test('semana mantém domingo a sábado e vira somente no domingo, inclusive entre anos',()=>{
 const rows=Object.freeze([aluno('Ana','1990-12-27'),aluno('Bia','1990-12-31'),aluno('Caio','1990-01-02'),aluno('Domingo','1990-01-03'),aluno('Inativo','1990-12-31','inativo')]);
 const semana={inicio:'2026-12-27',fim:'2027-01-02'};
 for(const dia of ['2026-12-27','2026-12-31','2027-01-02'])assert.deepEqual(semanaAniversariantes(dia),semana);
 assert.deepEqual(listarAniversariantes(rows,semana.inicio,semana.fim).map(a=>a.nome),['Ana','Bia','Caio']);
 const seguinte=semanaAniversariantes('2027-01-03');assert.deepEqual(listarAniversariantes(rows,seguinte.inicio,seguinte.fim).map(a=>a.nome),['Domingo']);assert.equal(rows[0].nome,'Ana');
});
test('lista diária não informa ano de nascimento, contatos, idade ou quem faz aniversário em outro dia',()=>{
 const rows=[aluno('Zeca','1980-02-29'),aluno('Ana','1992-02-29'),aluno('Amanhã','1990-03-01')];
 assert.equal(listarAniversariantes(rows,'2027-02-28').length,0);
 assert.deepEqual(listarAniversariantes(rows,'2028-02-29'),[{id:'Ana',nome:'Ana',dataAniversario:'2028-02-29'},{id:'Zeca',nome:'Zeca',dataAniversario:'2028-02-29'}]);
});
