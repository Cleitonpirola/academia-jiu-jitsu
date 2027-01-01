import {ChamadaAula} from './ChamadaAula';
import {useCallback,useEffect,useRef,useState} from 'react';
import type {UsuarioView} from '@tatame/shared';
import {StoreContext} from '../store';
import {initialData,initialResourceStatus,type Resource} from '../data';
import {loadResources} from '../load-data';
import {api,today} from '../lib';
import {paginaPermitida,recursosDoProfessor} from '../permissoes-professor';
import {PreferenciasAcademiaProvider} from '../preferencias-academia';
import {AttendancePage} from '../pages/AttendancePage';
import {StudentsPage} from '../pages/StudentsPage';
import {GraduandosPage} from '../pages/GraduandosPage';
import {AulasPage} from '../pages/AulasPage';
import {TurmasPage} from '../pages/TurmasPage';
import {Button,FormError} from '../components';

// Reutiliza as telas e a chamada dentro do portal, sem outro menu ou área.
export function RecursosInstrutor({usuario,pagina,aulaInicial,onNavegar,onAtualizarPortal,somenteChamada=false}:{usuario:UsuarioView;pagina:string;somenteChamada?:boolean;aulaInicial?:{id:string;dataAula:string};onNavegar:(pagina:string)=>void;onAtualizarPortal:()=>Promise<unknown>}) {
  const [data,setData]=useState(initialData),[status,setStatus]=useState(initialResourceStatus);
  const [revision,setRevision]=useState(0),[notice,setNotice]=useState('');
  const sequence=useRef(0),chave=somenteChamada?'aulas':recursosDoProfessor(usuario).join(',');
  const month=today().slice(0,7);
  const reload=useCallback(async()=>{
    const id=++sequence.current;
    const permitidos=chave.split(',') as Resource[];
    setData(atual=>{const next={...atual};for(const key of Object.keys(next) as Resource[])if(!permitidos.includes(key))Object.assign(next,{[key]:initialData()[key]});return next;});
    setStatus(atual=>{const next={...atual};for(const key of Object.keys(next) as Resource[])next[key]={loading:permitidos.includes(key),loaded:!permitidos.includes(key)||atual[key].loaded,error:null};return next;});
    await loadResources(month,api,{
      onSuccess:(resource,value)=>{if(id!==sequence.current)return;setData(atual=>({...atual,[resource]:value}));setStatus(atual=>({...atual,[resource]:{loading:false,loaded:true,error:null}}));},
      onFailure:(resource,error)=>{if(id!==sequence.current)return;setStatus(atual=>({...atual,[resource]:{loading:false,loaded:false,error}}));},
    },permitidos);
    if(id===sequence.current)setRevision(value=>value+1);
  },[chave,month]);
  useEffect(()=>{void reload();const refresh=()=>{if(!document.hidden)void reload();};const timer=window.setInterval(refresh,30000);window.addEventListener('focus',refresh);return()=>{sequence.current++;clearInterval(timer);window.removeEventListener('focus',refresh);};},[reload]);
  const mutate=async(path:string,method:string,body:unknown,message:string)=>{
    const result=await api(path,{method,...(body!==undefined?{body:JSON.stringify(body)}:{})});
    setNotice(message);await reload();await onAtualizarPortal();return result;
  };
  const atualizarTudo=async()=>{await reload();await onAtualizarPortal();};
  const permitido=paginaPermitida(usuario,pagina);
  const aulaSelecionada=data.aulas.find(a=>a.id===aulaInicial?.id);
  const error=Object.values(status).flatMap(item=>item.error?[item.error]:[]).join(' ');
  return <StoreContext.Provider value={{...data,administrador:false,gerenciarTreinos:paginaPermitida(usuario,'aulas'),graduacaoPermitida:paginaPermitida(usuario,'graduandos'),resourceStatus:status,month,revision,mutate,reload:atualizarTudo}}>
    <PreferenciasAcademiaProvider habilitado={false}>
      {notice&&<p className="portal-notice" role="status">{notice}</p>}
      <FormError message={error}/>{error&&<Button variant="secondary" onClick={()=>void reload()}>Tentar novamente</Button>}
      {!permitido?<p role="status">Este acesso não está liberado.</p>:somenteChamada?(aulaSelecionada?<ChamadaAula aula={aulaSelecionada}/>:<p role="status">{status.aulas.loading?'Carregando alunos da aula…':'Aula indisponível. Atualize a agenda.'}</p>):pagina==='presencas'?<AttendancePage aulaInicial={aulaInicial}/>:pagina==='alunos'?<StudentsPage onPayments={()=>{}}/>:pagina==='graduandos'?<GraduandosPage/>:pagina==='aulas'?<AulasPage onGerenciarGrade={()=>onNavegar('turmas')}/>:pagina==='turmas'?<TurmasPage onAgenda={()=>onNavegar('aulas')}/>:null}
    </PreferenciasAcademiaProvider>
  </StoreContext.Provider>;
}
