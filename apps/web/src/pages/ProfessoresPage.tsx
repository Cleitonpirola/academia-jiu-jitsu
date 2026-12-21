import {useCallback,useEffect,useState,type FormEvent} from 'react';
import type {ProfessorView} from '@tatame/shared';
import {Button,Field,FormError,Modal,Empty} from '../components';
import {RefreshButton} from '../components/RefreshButton';
import {api} from '../lib';

export function ProfessoresPage(){
  const [lista,setLista]=useState<ProfessorView[]|null>(null),[erro,setErro]=useState(''),[busy,setBusy]=useState(false),[novo,setNovo]=useState(false);
  const [nome,setNome]=useState(''),[email,setEmail]=useState(''),[convite,setConvite]=useState(''),[copiado,setCopiado]=useState(false);
  const load=useCallback(async()=>{setLista(await api<ProfessorView[]>('/professores'));},[]);
  useEffect(()=>{void load().catch(e=>setErro(e.message));},[load]);
  const mostrarConvite=(token:string)=>{setConvite(`${window.location.origin}/#ativar=${encodeURIComponent(token)}`);setCopiado(false);};
  const salvar=async(e:FormEvent)=>{e.preventDefault();setBusy(true);setErro('');try{const r=await api<{token:string}>('/professores',{method:'POST',body:JSON.stringify({nome,email})});setNovo(false);setNome('');setEmail('');mostrarConvite(r.token);await load();}catch(e){setErro((e as Error).message);}finally{setBusy(false);}};
  const acao=async(p:ProfessorView,convidar=false)=>{setBusy(true);setErro('');try{if(convidar){const r=await api<{token:string}>(`/professores/${p.id}/convite`,{method:'POST',body:'{}'});mostrarConvite(r.token);}else await api(`/professores/${p.id}/situacao`,{method:'PATCH',body:JSON.stringify({ativo:!p.ativo})});await load();}catch(e){setErro((e as Error).message);}finally{setBusy(false);}};
  return <><div className="page-heading"><h1>Professores</h1><Button onClick={()=>{setErro('');setNovo(true);}}>Cadastrar professor</Button></div>
    {!novo&&<FormError message={erro}/>}
    {lista===null?<RefreshButton onRefresh={load}>Carregar professores</RefreshButton>:!lista.length?<Empty title="Nenhum professor cadastrado" description=""/>:<section className="card"><div className="table-wrap"><table><thead><tr><th>Professor</th><th>E-mail</th><th>Acesso</th><th>Ações</th></tr></thead><tbody>{lista.map(p=><tr key={p.id}><td>{p.nome}</td><td>{p.email}</td><td>{!p.ativo?'Desativado':p.acessoAtivado?'Ativo':'Aguardando primeiro acesso'}</td><td><div className="row-actions">{p.ativo&&!p.acessoAtivado&&<Button variant="secondary" disabled={busy} onClick={()=>void acao(p,true)}>Gerar convite</Button>}<Button variant="secondary" disabled={busy} onClick={()=>void acao(p)}>{p.ativo?'Desativar':'Reativar'}</Button></div></td></tr>)}</tbody></table></div></section>}
    {novo&&<Modal title="Cadastrar professor" onClose={()=>{if(!busy)setNovo(false);}}><form onSubmit={salvar}><FormError message={erro}/><div className="form-grid"><Field label="Nome completo"><input autoComplete="name" required minLength={2} maxLength={120} value={nome} onChange={e=>setNome(e.target.value)}/></Field><Field label="E-mail"><input autoComplete="email" required type="email" maxLength={180} value={email} onChange={e=>setEmail(e.target.value)}/></Field></div><div className="form-actions"><Button variant="secondary" disabled={busy} onClick={()=>setNovo(false)}>Cancelar</Button><Button type="submit" disabled={busy}>{busy?'Cadastrando…':'Cadastrar e gerar convite'}</Button></div></form></Modal>}
    {convite&&<Modal title="Convite do professor" onClose={()=>setConvite('')}><p>Envie somente ao professor. Ele cria a própria senha. O link vale por 24 horas.</p><Field label="Link de primeiro acesso"><input readOnly value={convite} onFocus={e=>e.currentTarget.select()}/></Field><div className="form-actions"><Button onClick={()=>void navigator.clipboard.writeText(convite).then(()=>setCopiado(true)).catch(()=>setErro('Selecione e copie o link acima.'))}>{copiado?'Copiado':'Copiar link'}</Button></div></Modal>}
  </>;
}
