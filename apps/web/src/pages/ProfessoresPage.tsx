import {useCallback,useEffect,useState,type FormEvent} from 'react';
import {lerPermissoesInstrutor,type PermissoesInstrutor,type ProfessorView} from '@tatame/shared';
import {Button,FormError,Modal,Empty} from '../components';
import {RefreshButton} from '../components/RefreshButton';
import {api} from '../lib';

import {SelecionarAlunoEquipe,type CandidatoEquipe} from '../components/SelecionarAlunoEquipe';
export function ProfessoresPage(){
  const [lista,setLista]=useState<ProfessorView[]|null>(null),[erro,setErro]=useState(''),[busy,setBusy]=useState(false),[novo,setNovo]=useState(false);
  const [editarPermissoes,setEditarPermissoes]=useState<ProfessorView|null>(null),[permissoes,setPermissoes]=useState<PermissoesInstrutor>(()=>lerPermissoesInstrutor(null)),[aviso,setAviso]=useState('');
  const [candidatos,setCandidatos]=useState<CandidatoEquipe[]|null>(null),[alunoId,setAlunoId]=useState('');
  const load=useCallback(async()=>{setLista(await api<ProfessorView[]>('/professores'));},[]);
  useEffect(()=>{void load().catch(e=>setErro(e.message));},[load]);
  const abrir=async()=>{setErro('');setAlunoId('');setCandidatos(null);setNovo(true);try{setCandidatos(await api<CandidatoEquipe[]>('/professores/candidatos'));}catch(e){setErro((e as Error).message);}};
  const salvar=async(e:FormEvent)=>{e.preventDefault();if(!candidatos?.some(a=>a.id===alunoId)){setErro('Selecione um aluno da lista.');return;}setBusy(true);setErro('');try{await api('/professores',{method:'POST',body:JSON.stringify({alunoId})});setNovo(false);await load();}catch(e){setErro((e as Error).message);}finally{setBusy(false);}};
  const acao=async(p:ProfessorView)=>{setBusy(true);setErro('');try{await api(`/professores/${p.id}/situacao`,{method:'PATCH',body:JSON.stringify({ativo:!p.ativo})});await load();}catch(e){setErro((e as Error).message);}finally{setBusy(false);}};
  const abrirPermissoes=(professor:ProfessorView)=>{setErro('');setAviso('');setPermissoes(lerPermissoesInstrutor(professor.permissoesInstrutor));setEditarPermissoes(professor);};
  const salvarPermissoes=async(e:FormEvent)=>{e.preventDefault();if(!editarPermissoes||busy)return;setBusy(true);setErro('');try{await api(`/professores/${editarPermissoes.id}/permissoes`,{method:'PUT',body:JSON.stringify(permissoes)});setEditarPermissoes(null);await load();setAviso('Permissões atualizadas.');}catch(e){setErro((e as Error).message);}finally{setBusy(false);}};
  return <><div className="page-heading"><h1>Instrutores e professores</h1><Button onClick={()=>void abrir()}>Liberar acesso</Button></div>
    {aviso&&<p role="status" className="portal-notice">{aviso}</p>}{!novo&&!editarPermissoes&&<FormError message={erro}/>}
    {lista===null?<RefreshButton onRefresh={load}>Carregar professores</RefreshButton>:!lista.length?<Empty title="Nenhum instrutor ou professor liberado" description=""/>:<section className="card"><div className="table-wrap"><table><thead><tr><th>Nome</th><th>Função</th><th>Acesso</th><th>Ações</th></tr></thead><tbody>{lista.map(p=><tr key={p.id}><td>{p.nome}</td><td>{p.funcao==='instrutor'?'Instrutor':'Professor'}</td><td>{!p.ativo?'Desativado':p.alunoId?'Mesmo login do aluno':p.acessoAtivado?'Ativo':'Primeiro acesso pendente'}</td><td><div className="row-actions">{p.funcao==='instrutor'&&<Button variant="secondary" disabled={busy} onClick={()=>abrirPermissoes(p)}>Permissões</Button>}<Button variant="secondary" disabled={busy} onClick={()=>void acao(p)}>{p.alunoId?`Retirar acesso de ${p.funcao}`:p.ativo?'Desativar':'Reativar'}</Button></div></td></tr>)}</tbody></table></div></section>}
    {novo&&<Modal title="Liberar instrutor ou professor" onClose={()=>{if(!busy)setNovo(false);}}><form onSubmit={salvar}><FormError message={erro}/><SelecionarAlunoEquipe candidatos={candidatos??[]} value={alunoId} onChange={setAlunoId} disabled={busy||candidatos===null}/><p className="helper">{candidatos===null?'Carregando alunos…':!candidatos.length?'Nenhum aluno com faixa roxa, marrom ou preta e acesso ativado disponível.':'Ele continua usando o mesmo login e senha.'}</p><div className="form-actions"><Button variant="secondary" disabled={busy} onClick={()=>setNovo(false)}>Cancelar</Button><Button type="submit" disabled={busy||!alunoId}>{busy?'Liberando…':`Liberar ${candidatos?.find(a=>a.id===alunoId)?.funcao??'acesso'}`}</Button></div></form></Modal>}
    {editarPermissoes&&<Modal title={`Permissões de ${editarPermissoes.nome}`} onClose={()=>{if(!busy)setEditarPermissoes(null);}}><form onSubmit={salvarPermissoes}><FormError message={erro}/><p>Registrar presenças já está liberado.</p><fieldset disabled={busy} className="permissoes-instrutor">
      {([{chave:'alunos',rotulo:'Gerenciar alunos'},{chave:'graduacoes',rotulo:'Alterar graduações'},{chave:'treinos',rotulo:'Gerenciar treinos e turmas'}] as const).map(({chave,rotulo})=><label key={chave}><input type="checkbox" checked={permissoes[chave]} onChange={e=>setPermissoes(atual=>({...atual,[chave]:e.target.checked}))}/>{rotulo}</label>)}
    </fieldset><div className="form-actions"><Button variant="secondary" disabled={busy} onClick={()=>setEditarPermissoes(null)}>Cancelar</Button><Button type="submit" disabled={busy}>{busy?'Salvando…':'Salvar permissões'}</Button></div></form></Modal>}
  </>;
}
