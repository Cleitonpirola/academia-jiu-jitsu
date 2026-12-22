import {useCallback,useEffect,useState,type FormEvent} from 'react';
import type {ProfessorView} from '@tatame/shared';
import {Button,Field,FormError,Modal,Empty} from '../components';
import {RefreshButton} from '../components/RefreshButton';
import {api,fold} from '../lib';

type Candidato={id:string;nome:string;funcao:'instrutor'|'professor'};
export function ProfessoresPage(){
  const [lista,setLista]=useState<ProfessorView[]|null>(null),[erro,setErro]=useState(''),[busy,setBusy]=useState(false),[novo,setNovo]=useState(false);
  const [candidatos,setCandidatos]=useState<Candidato[]|null>(null),[busca,setBusca]=useState(''),[alunoId,setAlunoId]=useState('');
  const load=useCallback(async()=>{setLista(await api<ProfessorView[]>('/professores'));},[]);
  useEffect(()=>{void load().catch(e=>setErro(e.message));},[load]);
  const abrir=async()=>{setErro('');setBusca('');setAlunoId('');setCandidatos(null);setNovo(true);try{setCandidatos(await api<Candidato[]>('/professores/candidatos'));}catch(e){setErro((e as Error).message);}};
  const salvar=async(e:FormEvent)=>{e.preventDefault();setBusy(true);setErro('');try{await api('/professores',{method:'POST',body:JSON.stringify({alunoId})});setNovo(false);await load();}catch(e){setErro((e as Error).message);}finally{setBusy(false);}};
  const acao=async(p:ProfessorView)=>{setBusy(true);setErro('');try{await api(`/professores/${p.id}/situacao`,{method:'PATCH',body:JSON.stringify({ativo:!p.ativo})});await load();}catch(e){setErro((e as Error).message);}finally{setBusy(false);}};
  return <><div className="page-heading"><h1>Instrutores e professores</h1><Button onClick={()=>void abrir()}>Liberar acesso</Button></div>
    {!novo&&<FormError message={erro}/>}
    {lista===null?<RefreshButton onRefresh={load}>Carregar professores</RefreshButton>:!lista.length?<Empty title="Nenhum instrutor ou professor liberado" description=""/>:<section className="card"><div className="table-wrap"><table><thead><tr><th>Nome</th><th>Função</th><th>Acesso</th><th>Ações</th></tr></thead><tbody>{lista.map(p=><tr key={p.id}><td>{p.nome}</td><td>{p.funcao==='instrutor'?'Instrutor':'Professor'}</td><td>{!p.ativo?'Desativado':p.alunoId?'Mesmo login do aluno':p.acessoAtivado?'Ativo':'Primeiro acesso pendente'}</td><td><Button variant="secondary" disabled={busy} onClick={()=>void acao(p)}>{p.alunoId?`Retirar acesso de ${p.funcao}`:p.ativo?'Desativar':'Reativar'}</Button></td></tr>)}</tbody></table></div></section>}
    {novo&&<Modal title="Liberar instrutor ou professor" onClose={()=>{if(!busy)setNovo(false);}}><form onSubmit={salvar}><FormError message={erro}/><Field label="Buscar aluno"><input value={busca} onChange={e=>{setBusca(e.target.value);setAlunoId('');}}/></Field><Field label="Aluno"><select required value={alunoId} onChange={e=>setAlunoId(e.target.value)}><option value="">Selecione o aluno</option>{candidatos?.filter(a=>fold(a.nome).includes(fold(busca))).map(a=><option key={a.id} value={a.id}>{a.nome} · {a.funcao==='instrutor'?'Instrutor':'Professor'}</option>)}</select></Field><p className="helper">{candidatos===null?'Carregando alunos…':!candidatos.length?'Nenhum aluno com faixa roxa, marrom ou preta e acesso ativado disponível.':'Ele continua usando o mesmo login e senha.'}</p><div className="form-actions"><Button variant="secondary" disabled={busy} onClick={()=>setNovo(false)}>Cancelar</Button><Button type="submit" disabled={busy||!alunoId}>{busy?'Liberando…':`Liberar ${candidatos?.find(a=>a.id===alunoId)?.funcao??'acesso'}`}</Button></div></form></Modal>}
  </>;
}
