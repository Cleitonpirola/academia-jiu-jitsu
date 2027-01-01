import {TatameMark} from './components/TatameMark';
import {TecnicasPage} from './pages/TecnicasPage';
import {Aniversariantes} from './components/Aniversariantes';
import {RankingPage} from './pages/RankingPage';
import { PreferenciasAcademiaProvider } from './preferencias-academia';
import { ConfiguracoesPage } from './pages/ConfiguracoesPage';
import { ComunicadosPage } from './pages/ComunicadosPage';
import { GraduacoesPage } from './pages/GraduacoesPage';
import { GraduandosPage } from './pages/GraduandosPage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Video, LayoutDashboard, Award, GraduationCap, Megaphone, Users, CreditCard, DollarSign, CalendarCheck, CalendarDays, Sparkles, Menu, X, CheckCircle2, ChevronRight } from 'lucide-react';
import { MenuConta } from './components/MenuConta';
import { RefreshButton } from './components/RefreshButton';
import { api, today } from './lib';
import { StoreContext } from './store';
import { initialData, initialResourceStatus, startLoading, resourceLabels, type Resource } from './data';
import { loadResources } from './load-data';
import { DashboardPage } from './pages/DashboardPage';
import { StudentsPage, StudentForm } from './pages/StudentsPage';
import { PaymentsPage } from './pages/PaymentsPage';
import { AttendancePage } from './pages/AttendancePage';
import { IntelligencePage } from './pages/IntelligencePage';
import { TurmasPage } from './pages/TurmasPage';
import { AulasPage } from './pages/AulasPage';
import { DebitosPage } from './pages/DebitosPage';
import type { UsuarioView } from '@tatame/shared';
import {ProfessoresPage} from './pages/ProfessoresPage';
import {paginaPermitida,recursosDoProfessor} from './permissoes-professor';
const navigation=[{id:'dashboard',label:'Visão geral',icon:LayoutDashboard},{id:'alunos',label:'Alunos',icon:Users},{id:'graduandos',label:'Graduandos',icon:GraduationCap},{id:'graduacoes',label:'Regras de graduação',icon:Award},{id:'aulas',label:'Treinos',icon:CalendarDays},{id:'tecnicas',label:'Técnicas da semana',icon:Video},{id:'mensalidades',label:'Mensalidades',icon:DollarSign},{id:'debitos',label:'Débitos',icon:CreditCard},{id:'comunicados',label:'Comunicados',icon:Megaphone},{id:'ranking',label:'Ranking',icon:Award},{id:'presencas',label:'Presenças',icon:CalendarCheck},{id:'inteligencia',label:'Inteligência',icon:Sparkles}];
const requiredResources: Record<string, Resource[]> = {
  dashboard: ['dashboard', 'alunos', 'mensalidades'], alunos: ['alunos'], graduandos: [],
  tecnicas: [], ranking: [], graduacoes: [], configuracoes: [], comunicados: ['alunos'], debitos: [], mensalidades: ['mensalidades', 'alunos'], presencas: ['alunos','aulas'], inteligencia: [], turmas: ['turmas', 'alunos'], aulas: ['aulas', 'turmas'],
};
export default function App({ usuario, onLogout, onStudentArea }: { usuario: UsuarioView; onLogout: () => void; onStudentArea?: () => void }) {
  const administrador=usuario.perfil==='admin';
  const recursosPermitidos=recursosDoProfessor(usuario),recursosChave=recursosPermitidos.join(',');
  const gerenciarTreinos=paginaPermitida(usuario,'aulas');
  const graduacaoPermitida=paginaPermitida(usuario,'graduandos');
  const [page,setPage]=useState(administrador?'dashboard':gerenciarTreinos?'aulas':'presencas');const [month,setMonth]=useState(today().slice(0,7));
  const navigationPage=page==='turmas'?'aulas':page;
  const [data,setData]=useState(initialData);const [resourceStatus,setResourceStatus]=useState(initialResourceStatus);
  const [toast,setToast]=useState('');const [revision,setRevision]=useState(0);const [studentForm,setStudentForm]=useState(false);const [paymentStudent,setPaymentStudent]=useState('');
  const loadId=useRef(0);
  const requestedMonth=useRef(month);
  const reload=useCallback(async()=>{
    const version=++loadId.current;
    const periodChanged=requestedMonth.current!==month;
    requestedMonth.current=month;
    setResourceStatus(previous=>{
      const next=startLoading(previous,periodChanged?['dashboard']:[]);
      if(!administrador)for(const key of Object.keys(next) as Resource[])if(!recursosPermitidos.includes(key))next[key]={loading:false,loaded:true,error:null};
      return next;
    });
    if(!administrador)setData(previous=>{const limpo={...previous};for(const key of Object.keys(limpo) as Resource[])if(!recursosPermitidos.includes(key))Object.assign(limpo,{[key]:initialData()[key]});return limpo;});
    if(periodChanged)setData(previous=>({...previous,dashboard:null}));
    await loadResources(month, api, {
      onSuccess: (resource, value) => {
        if(version!==loadId.current)return;
        setData(previous=>({...previous,[resource]:value}));
        setResourceStatus(previous=>({...previous,[resource]:{loading:false,loaded:true,error:null}}));
      },
      onFailure: (resource, message) => {
        if(version!==loadId.current)return;
        setData(previous=>({...previous,[resource]:initialData()[resource]}));
        setResourceStatus(previous=>({...previous,[resource]:{loading:false,loaded:false,error:message}}));
      },
    },administrador?undefined:recursosPermitidos);
    if(version===loadId.current)setRevision(value=>value+1);
  },[month,administrador,recursosChave]);
  useEffect(()=>{void reload();},[reload]);
  useEffect(()=>{if(!paginaPermitida(usuario,page))setPage(administrador?'dashboard':'presencas');},[usuario,page,administrador]);
  useEffect(()=>{
    const refresh=()=>{if(!document.hidden)void reload();};
    const timer=window.setInterval(refresh,30000);
    window.addEventListener('focus',refresh);
    document.addEventListener('visibilitychange',refresh);
    return()=>{clearInterval(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};
  },[reload]);
  useEffect(()=>{if(!toast)return;const timer=setTimeout(()=>setToast(''),5000);return()=>clearTimeout(timer);},[toast]);
  const mutate=async(path:string,method:string,body:unknown,message:string)=>{const result=await api(path,{method,...(body!==undefined?{body:JSON.stringify(body)}:{})});setToast(message);void reload();return result;};
  const [menuAberto, setMenuAberto] = useState(false);
  const sidebar=useRef<HTMLElement>(null);
  useEffect(()=>{
    if(!menuAberto)return;
    const fecharFora=(event:PointerEvent|FocusEvent)=>{
      if(event.target instanceof Node&&!sidebar.current?.contains(event.target))setMenuAberto(false);
    };
    document.addEventListener('pointerdown',fecharFora);
    document.addEventListener('focusin',fecharFora);
    return()=>{document.removeEventListener('pointerdown',fecharFora);document.removeEventListener('focusin',fecharFora);};
  },[menuAberto]);
  const goto=(id:string)=>{if(!paginaPermitida(usuario,id))return;setMenuAberto(false);setPage(id);if(id==='mensalidades')setPaymentStudent('');};
  const viewPayments=(id:string)=>{setPaymentStudent(id);setPage('mensalidades');};
  const required=requiredResources[page] || [];
  const pageLoading=required.some(resource=>resourceStatus[resource].loading);
  const pageHasData=required.every(resource=>resourceStatus[resource].loaded);
  const pageError=required.filter(resource=>resourceStatus[resource].error).map(resource=>`${resourceLabels[resource]}: ${resourceStatus[resource].error}`).join(' ');
  const partialUpdate=Object.values(resourceStatus).some(state=>state.error);
  return <StoreContext.Provider value={{...data,administrador,gerenciarTreinos,graduacaoPermitida,resourceStatus,month,revision,mutate,reload}}>
    <PreferenciasAcademiaProvider habilitado={administrador}><div className="app-shell">
      <aside className="sidebar" ref={sidebar} onKeyDown={event => {
        if (event.key === 'Escape' && menuAberto) {
          setMenuAberto(false);
          event.currentTarget.querySelector<HTMLButtonElement>('.sidebar-toggle')?.focus();
        }
      }}>
        <button type="button" className="sidebar-toggle" aria-controls="navegacao-principal" aria-expanded={menuAberto} onClick={() => setMenuAberto(aberto => !aberto)}>
          <Menu size={20} aria-hidden="true"/> Menu
        </button>
        <a className="brand" href="#" onClick={event=>{event.preventDefault();goto(administrador?'dashboard':gerenciarTreinos?'aulas':'presencas');}}>
          <TatameMark/><div>tatame<small>{administrador?'GESTÃO DE ACADEMIA':usuario.funcaoDocente==='instrutor'?'ÁREA DO INSTRUTOR':'ÁREA DO PROFESSOR'}</small></div>
        </a>
        <nav id="navegacao-principal" className={menuAberto ? 'is-open' : undefined} aria-label="Navegação principal">
          {[...navigation,{id:'professores',label:'Equipe técnica',icon:GraduationCap}].filter(({id})=>paginaPermitida(usuario,id)).map(({id,label,icon:Icon})=><button key={id} className={navigationPage===id?'nav-item active':'nav-item'} onClick={()=>goto(id)} aria-current={navigationPage===id?'page':undefined}>
            <Icon size={20}/><span>{label}</span>
            {id==='inteligencia'?<span className="new-tag">IA</span>:<ChevronRight size={12} className="nav-seta" aria-hidden="true"/>}
          </button>)}
        </nav>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <MenuConta onStudentArea={onStudentArea} nome={usuario.nome} onSettings={administrador?()=>goto('configuracoes'):undefined} onLogout={onLogout}/>
        </header>
        <main>
          {data.health?.database==='sqlite'&&<div className="demo-label"><span className="demo-dot"/>Ambiente local para validação · dados iniciais fictícios · alterações salvas neste computador</div>}
          {pageError&&<div className="connection-error" role="alert"><span>{pageError}</span><RefreshButton variant="secondary" onRefresh={reload}>Tentar novamente</RefreshButton></div>}
          {!pageError&&pageLoading&&!pageHasData?<div className="loading-screen"><div className="spinner"/><h2>Preparando sua academia</h2><p>Carregando os dados desta área…</p></div>:pageError?null:<>
            {page==='dashboard'&&<DashboardPage onMonthChange={setMonth} onNewStudent={()=>setStudentForm(true)} onPayments={()=>goto('mensalidades')} onStudents={()=>goto('alunos')}/>}
            {page==='alunos'&&paginaPermitida(usuario,'alunos')&&<StudentsPage onPayments={viewPayments}/>}
            {page==='professores'&&administrador&&<ProfessoresPage/>}
            {page==='graduandos'&&graduacaoPermitida&&<GraduandosPage/>}
            {page==='graduacoes'&&<GraduacoesPage/>}
            {page==='comunicados'&&<ComunicadosPage/>}
            {page==='configuracoes'&&<ConfiguracoesPage/>}
            {page==='turmas'&&gerenciarTreinos&&<TurmasPage onAgenda={()=>goto('aulas')}/>}
            {page==='aulas'&&gerenciarTreinos&&<>{!administrador&&usuario.funcaoDocente!=='instrutor'&&<Aniversariantes/>}<AulasPage onGerenciarGrade={()=>goto('turmas')}/></>}
            {page==='mensalidades'&&<PaymentsPage initialStudent={paymentStudent}/>}
            {page==='debitos'&&<DebitosPage/>}
            {page==='ranking'&&<RankingPage/>}{page==='tecnicas'&&<TecnicasPage/>}
            {page==='presencas'&&<AttendancePage onAgenda={gerenciarTreinos?()=>goto('aulas'):undefined}/>}
            {page==='inteligencia'&&<IntelligencePage onMonthChange={setMonth}/>}
          </>}
          {partialUpdate && <footer className="app-footer">
            <span>Alguns dados estão indisponíveis <X size={13} aria-hidden="true"/></span>
          </footer>}
        </main>
      </div>
      {toast&&<div className="toast" role="status"><CheckCircle2 size={20}/><span>{toast}</span><button aria-label="Fechar aviso" onClick={()=>setToast('')}><X size={17}/></button></div>}
      {studentForm&&<StudentForm onClose={()=>setStudentForm(false)}/>}
    </div>
  </PreferenciasAcademiaProvider></StoreContext.Provider>;
}
