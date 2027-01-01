import {it} from 'node:test';
import assert from 'node:assert/strict';
import {paginaPermitida,recursosProfessor,recursosDoProfessor,instrutorNoPortal} from './permissoes-professor';
import {loadResources} from './load-data';

it('instrutor vinculado entra no portal do aluno mesmo com extras; professor e admin mantêm a gestão',()=>{
 const usuario={id:'i',nome:'Instrutor',email:'i@teste.invalid',perfil:'professor' as const,alunoId:'a',funcaoDocente:'instrutor' as const};
 assert.equal(instrutorNoPortal(usuario),true);
 assert.equal(instrutorNoPortal({...usuario,permissoesInstrutor:{alunos:true,graduacoes:true,treinos:true}}),true);
 assert.equal(instrutorNoPortal({...usuario,funcaoDocente:'professor'}),false);
 assert.equal(instrutorNoPortal({...usuario,perfil:'admin'}),false);
 assert.equal(instrutorNoPortal({...usuario,perfil:'aluno'}),false);
 assert.equal(instrutorNoPortal({...usuario,alunoId:null}),false);
});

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

it('instrutor inicia apenas com presenças; liberações independentes não concedem administração',()=>{
 const usuario={id:'i',nome:'Instrutor',email:'i@teste.invalid',perfil:'professor' as const,alunoId:'a',funcaoDocente:'instrutor' as const};
 assert.equal(paginaPermitida(usuario,'presencas'),true);
 assert.deepEqual(recursosDoProfessor(usuario),['aulas']);
 for(const pagina of ['alunos','graduandos','aulas','turmas','professores','mensalidades'])assert.equal(paginaPermitida(usuario,pagina),false,pagina);
 const permissoesInstrutor={alunos:true,graduacoes:false,treinos:false};
 assert.equal(paginaPermitida({...usuario,permissoesInstrutor},'alunos'),true);
 assert.equal(paginaPermitida({...usuario,permissoesInstrutor},'graduandos'),false);
 const completo={...usuario,permissoesInstrutor:{alunos:true,graduacoes:true,treinos:true}};
 for(const pagina of ['alunos','graduandos','aulas','turmas'])assert.equal(paginaPermitida(completo,pagina),true,pagina);
 for(const pagina of ['professores','dashboard','mensalidades','configuracoes'])assert.equal(paginaPermitida(completo,pagina),false,pagina);
});
