import {useEffect,useState} from 'react';
import {Button,FormError} from '../components';
import {api} from '../lib';

type Acesso={professor:boolean;disponivel:boolean};
export function AcessoProfessorAluno({alunoId}:{alunoId:string}){
  const [acesso,setAcesso]=useState<Acesso|null>(null),[erro,setErro]=useState(''),[busy,setBusy]=useState(false);
  useEffect(()=>{let ativo=true;void api<Acesso>(`/professores/alunos/${alunoId}`).then(a=>{if(ativo)setAcesso(a);}).catch(e=>{if(ativo)setErro(e.message);});return()=>{ativo=false;};},[alunoId]);
  const alterar=async()=>{if(!acesso)return;setBusy(true);setErro('');try{setAcesso(await api<Acesso>(`/professores/alunos/${alunoId}`,{method:'PUT',body:JSON.stringify({professor:!acesso.professor})}));}catch(e){setErro((e as Error).message);}finally{setBusy(false);}};
  return <section className="mt-5"><h3>Acesso de professor</h3><FormError message={erro}/>{acesso?<><p className="helper">{acesso.professor?'Liberado · usa o mesmo login do aluno':acesso.disponivel?'Usa o mesmo login e senha do aluno.':'O aluno precisa ter o acesso próprio ativado.'}</p><Button variant="secondary" disabled={busy||(!acesso.professor&&!acesso.disponivel)} onClick={()=>void alterar()}>{busy?'Salvando…':acesso.professor?'Retirar acesso de professor':'Liberar acesso de professor'}</Button></>:!erro&&<p role="status">Consultando acesso…</p>}</section>;
}
