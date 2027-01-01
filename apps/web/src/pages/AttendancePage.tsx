import {RefreshButton} from '../components/RefreshButton';
import {DiasAulas} from '../components/DiasAulas';
import {dateLabel} from '../lib';
import { useState } from 'react';
import { CalendarCheck } from 'lucide-react';
import { useAcademia } from '../store';
import { Button, Empty, FormError } from '../components';
import { today } from '../lib';
import { ChamadaAula } from '../components/ChamadaAula';
import { CidadeTreino } from '../components/CidadeTreino';
export function AttendancePage({onAgenda,aulaInicial}:{onAgenda?:()=>void;aulaInicial?:{id:string;dataAula:string}}){
 const {aulas,resourceStatus,reload}=useAcademia();
 const [date,setDate]=useState(()=>aulaInicial?.dataAula??today()),[aulaId,setAulaId]=useState(aulaInicial?.id??'');
 const rows=aulas.filter(a=>a.dataAula===date).sort((a,b)=>a.horaInicio.localeCompare(b.horaInicio)||a.titulo.localeCompare(b.titulo));
 const selected=rows.find(a=>a.id===aulaId);
 return <><div className="page-heading"><div><h1>Presenças<span className="heading-dot">.</span></h1></div>{onAgenda&&<Button variant="secondary" onClick={onAgenda}><CalendarCheck size={16}/>Ver agenda</Button>}</div>
 <DiasAulas dia={date} onChange={v=>{setDate(v);setAulaId('');}} diasComAula={aulas.filter(a=>a.situacao!=='cancelada').map(a=>a.dataAula)}/><FormError message={resourceStatus.aulas.error??''}/>{resourceStatus.aulas.error&&<RefreshButton onRefresh={reload}>Recarregar aulas</RefreshButton>}
 {selected?<><div className="portal-section-heading"><div><h2>{selected.horaInicio} · {selected.titulo}</h2><CidadeTreino cidade={selected.cidade}/><p>{dateLabel(date)} · {selected.professor}</p></div><Button variant="secondary" onClick={()=>setAulaId('')}>Voltar às aulas do dia</Button></div><ChamadaAula key={selected.id} aula={selected}/></>:<><h2>Aulas de {dateLabel(date)}</h2>{rows.length?<div className="aulas-do-dia">{rows.map(a=><article className="card aula-dia" key={a.id}><div className="aula-dia-horario"><strong>{a.horaInicio}</strong><small>até {a.horaFim}</small></div><div><h3>{a.titulo}</h3><CidadeTreino cidade={a.cidade}/><p>{a.professor}</p><small>{a.situacao==='cancelada'?'Aula cancelada':`${a.chamada.filter(p=>p.presente).length} presentes · ${a.checkins.filter(c=>!a.chamada.some(p=>p.alunoId===c.alunoId)).length} aguardando confirmação`}</small></div><Button variant="secondary" onClick={()=>setAulaId(a.id)}>Ver presenças</Button></article>)}</div>:<Empty title={resourceStatus.aulas.loading?'Carregando aulas…':'Nenhuma aula neste dia'} description={onAgenda?"Escolha outro dia, configure os horários fixos ou adicione um horário extra na agenda.":"Escolha outro dia para consultar as presenças."} action={onAgenda?<Button onClick={onAgenda}>Abrir agenda</Button>:undefined}/>}</>}
 </>;
}
