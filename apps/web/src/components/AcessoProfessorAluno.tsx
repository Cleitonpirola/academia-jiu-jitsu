import {useEffect,useState} from 'react';
import {Button,FormError} from '../components';
import {api} from '../lib';

type Acesso={professor:boolean;disponivel:boolean;funcao:'instrutor'|'professor'|null};
export function AcessoProfessorAluno({alunoId}:{alunoId:string}){
  const [acesso,setAcesso]=useState<Acesso|null>(null),[erro,setErro]=useState(''),[busy,setBusy]=useState(false);
  useEffect(()=>{let ativo=true;void api<Acesso>(`/professores/alunos/${alunoId}`).then(a=>{if(ativo)setAcesso(a);}).catch(e=>{if(ativo)setErro(e.message);});return()=>{ativo=false;};},[alunoId]);
  const alterar=async()=>{if(!acesso)return;setBusy(true);setErro('');try{setAcesso(await api<Acesso>(`/professores/alunos/${alunoId}`,{method:'PUT',body:JSON.stringify({professor:!acesso.professor})}));}catch(e){setErro((e as Error).message);}finally{setBusy(false);}};
  if(acesso&&!acesso.funcao)return null;
  return <section className="mt-5">{acesso&&<h3>Acesso de {acesso.funcao}</h3>}<FormError message={erro}/>{acesso?<><p className="helper">{acesso.professor?'Liberado · usa o mesmo login do aluno':acesso.disponivel?'Usa o mesmo login e senha do aluno.':'O aluno precisa ter o acesso próprio ativado.'}</p><Button variant="secondary" disabled={busy||(!acesso.professor&&!acesso.disponivel)} onClick={()=>void alterar()}>{busy?'Salvando…':`${acesso.professor?'Retirar':'Liberar'} acesso de ${acesso.funcao}`}</Button></>:!erro&&<p role="status">Consultando acesso…</p>}</section>;
}
