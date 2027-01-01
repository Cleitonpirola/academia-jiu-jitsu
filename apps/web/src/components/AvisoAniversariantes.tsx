import {useState} from 'react';
import {Cake} from 'lucide-react';
import {Button,FormError,Modal,Person} from '../components';
import {api} from '../lib';
import {useAniversariantes} from '../use-aniversariantes';
export function AvisoAniversariantes({pausado=false}:{pausado?:boolean}){
 const {dados}=useAniversariantes();
 const [ciencia,setCiencia]=useState(''),[busy,setBusy]=useState(false),[erro,setErro]=useState('');
 const chave=dados?dados.usuarioId+':'+dados.dia:'';
 async function confirmar(){
  if(!dados||busy)return;setBusy(true);setErro('');const dia=dados.dia,atual=chave;
  try{await api('/equipe/aniversariantes/ciencia',{method:'PUT',body:JSON.stringify({dia})});setCiencia(atual);}
  catch(e){setErro((e as Error).message);}finally{setBusy(false);}
 }
 if(pausado||!dados||dados.ciente||ciencia===chave||!dados.aniversariantes.length)return null;
 return <Modal title={dados.aniversariantes.length===1?'Aniversariante do dia':'Aniversariantes do dia'} className="modal-aniversariantes" onClose={()=>void confirmar()}>
  <div className="birthday-student-intro"><Cake size={26} aria-hidden="true"/><p>Hoje é dia de celebrar na equipe!</p></div>
  <div className="birthday-student-list">{dados.aniversariantes.map(aluno=><Person key={aluno.id} name={aluno.nome} alunoId={aluno.id}/>)}</div>
  <FormError message={erro}/><div className="form-actions"><Button disabled={busy} onClick={()=>void confirmar()}>{busy?'Salvando…':'Estou ciente'}</Button></div>
 </Modal>;
}
