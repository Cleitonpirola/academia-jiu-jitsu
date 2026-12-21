import {it} from 'node:test';
import assert from 'node:assert/strict';
import {paginaPermitida,recursosProfessor} from './permissoes-professor';
import {loadResources} from './load-data';

it('professor acessa somente alunos, treinos, presenças e graduandos; administração conserva as telas',()=>{
  for(const p of ['alunos','aulas','turmas','presencas','graduandos'])assert.equal(paginaPermitida('professor',p),true,p);
  for(const p of ['professores','dashboard','graduacoes','mensalidades','debitos','tecnicas','comunicados','configuracoes','inteligencia']){
    assert.equal(paginaPermitida('professor',p),false,p);assert.equal(paginaPermitida('admin',p),true,p);
  }
});
it('carregamento do professor não solicita financeiro, análises ou configurações',async()=>{
  const chamadas:string[]=[];
  await loadResources('2026-12',async<T>(p:string)=>{chamadas.push(p);return [] as T;},{onSuccess:()=>{},onFailure:()=>assert.fail('Carga inesperada')},recursosProfessor);
  assert.deepEqual(chamadas.sort(),['/alunos','/aulas','/turmas']);
});
