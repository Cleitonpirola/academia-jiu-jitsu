import {RecursosInstrutor} from '../components/RecursosInstrutor';
import {paginaPermitida} from '../permissoes-professor';
import {AvisoAniversariantes} from '../components/AvisoAniversariantes';
import {TatameMark} from '../components/TatameMark';
import {RefreshButton} from '../components/RefreshButton';
import { ParticipantesTreino } from '../components/ParticipantesTreino';
import {TecnicasAluno} from './TecnicasPage';
import {RankingPage} from './RankingPage';
import {AvatarFoto,FotoPerfilEditor} from '../components/FotoPerfil';
import {DiasAulas} from '../components/DiasAulas';
import { nomeAulaPorHorario } from '../nome-aula';
import { contarAulasRealizadas } from '../treinos-realizados';
import { GraduacaoAluno } from '../components/GraduacaoAluno';
import { HomenagemFaixa } from '../components/HomenagemFaixa';
import { Comunicados } from '../components/Comunicados';
import { useComunicados } from '../use-comunicados';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Bell, CalendarDays, CheckCircle2, Clock3, CreditCard, LogOut, Menu, User, PartyPopper } from 'lucide-react';
import type { AulaAlunoView, RespostaPortalAluno, UsuarioView } from '@tatame/shared';
import { Badge, Belt, Button, Empty, FormError, Modal } from '../components';
import { api, dateLabel, money, today } from '../lib';
import { mensagemAniversario } from '../aniversarios';
import { BloqueioFinanceiro } from '../components/BloqueioFinanceiro';
import { ResumoPlano } from '../components/ResumoPlano';
import { ResumoSaldoMensal } from '../components/SaldoMensalAluno';
import { FinanceiroAluno } from '../components/FinanceiroAluno';
import { PerfilAluno } from '../components/PerfilAluno';
import { CidadeTreino } from '../components/CidadeTreino';

function tituloDaAula(aula: AulaAlunoView) {
  return aula.origem === 'extra' ? aula.titulo : nomeAulaPorHorario(aula.horaInicio);
}

export function StudentPortal({ onLogout, onProfessorArea, funcaoDocente='professor', apiBase='/portal', responsavel=false, podeCheckin=true, usuarioInstrutor }: { onLogout: () => void; onProfessorArea?: () => void; funcaoDocente?: 'instrutor'|'professor'; apiBase?:string; responsavel?:boolean; podeCheckin?:boolean; usuarioInstrutor?:UsuarioView }) {
  const [response, setResponse] = useState<RespostaPortalAluno | null>(null);
  const data = response && !response.bloqueado ? response : null;
  const bloqueio = response?.bloqueado ? response : null;
  const [page, setPage] = useState('agenda');
  const [aulaChamada,setAulaChamada]=useState<{id:string;dataAula:string}|undefined>();
  const paginaInstrutor=page.startsWith('docente:')?page.slice(8):null;
  useEffect(()=>{if(paginaInstrutor&&(paginaInstrutor==='presencas'||!usuarioInstrutor||!paginaPermitida(usuarioInstrutor,paginaInstrutor)))setPage('agenda');},[usuarioInstrutor,paginaInstrutor]);
  const [avisoCobranca,setAvisoCobranca]=useState(false);
  const bloqueado=Boolean(bloqueio);
  useEffect(()=>{
    setAvisoCobranca(bloqueado);
    if(!bloqueado)return;
    const aoRetornar=()=>{if(!document.hidden)setAvisoCobranca(true);};
    document.addEventListener('visibilitychange',aoRetornar);
    window.addEventListener('focus',aoRetornar);
    return()=>{document.removeEventListener('visibilitychange',aoRetornar);window.removeEventListener('focus',aoRetornar);};
  },[bloqueado,apiBase,page]);
  const trocaFaixa = data?.trocaFaixa;
  const chaveHomenagem = trocaFaixa ? `tatame:faixa-vista:${apiBase}:${trocaFaixa.id}` : '';
  const [faixaVista,setFaixaVista]=useState('');
  let faixaPendente=Boolean(trocaFaixa&&faixaVista!==chaveHomenagem);
  try{if(localStorage.getItem(chaveHomenagem)==='1')faixaPendente=false;}catch{/* Conserva a homenagem nesta sessão. */}
  const [error, setError] = useState('');
  const [notice, setNotice] = useState<{mensagem:string; aulaId?:string}|null>(null);
  const menuPortal = useRef<HTMLDetailsElement>(null);
  const menuId = useId();
  useEffect(() => {
    const fecharFora = (event: PointerEvent | FocusEvent) => {
      const menu = menuPortal.current;
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false;
    };
    const fecharEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && menuPortal.current?.open) {
        menuPortal.current.open = false;
        menuPortal.current.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('pointerdown', fecharFora);
    document.addEventListener('focusin', fecharFora);
    document.addEventListener('keydown', fecharEscape);
    return () => {
      document.removeEventListener('pointerdown', fecharFora);
      document.removeEventListener('focusin', fecharFora);
      document.removeEventListener('keydown', fecharEscape);
    };
  }, []);
  const navegar = (destino: string) => {
    setPage(destino);
    if (menuPortal.current?.open) {
      menuPortal.current.open = false;
      menuPortal.current.querySelector('summary')?.focus();
    }
  };
  const caixaComunicados = useComunicados(apiBase);
  const comunicadosPendentes = caixaComunicados.rows.filter(comunicado => !comunicado.resposta);
  const destaque = [...comunicadosPendentes].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))[0];
  const painelComunicados = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (page === 'avisos') painelComunicados.current?.focus();
  }, [page]);
  const [dia, setDia] = useState(today());
  const [diaSelecionado, setDiaSelecionado] = useState(today);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [adicional,setAdicional] = useState<AulaAlunoView|null>(null);
  const sequence = useRef(0);
  const load = useCallback(async () => {
    const id = ++sequence.current;
    setLoading(true);
    try {
      const result = await api<RespostaPortalAluno>(apiBase);
      if (id === sequence.current) {
        setResponse(result); setError(''); setDia(today());
        if (result.bloqueado) setNotice(null);
        return result;
      }
    } catch (error) { if (id === sequence.current) { setResponse(atual=>atual?.bloqueado?atual:null); setNotice(null); setError((error as Error).message); } }
    finally { if (id === sequence.current) setLoading(false); }
  }, [apiBase]);
  useEffect(() => {
    void load();
    const refresh = () => { if (!document.hidden) void load(); };
    const timer = window.setInterval(refresh, 30_000);
    window.addEventListener('focus', refresh); document.addEventListener('visibilitychange', refresh);
    return () => { sequence.current++; clearInterval(timer); window.removeEventListener('focus', refresh); document.removeEventListener('visibilitychange', refresh); };
  }, [load]);
  const checkin = async (aula: AulaAlunoView, acao: 'registrar' | 'cancelar' = 'registrar') => {
    const path = `${apiBase}/aulas/${aula.id}/checkin`;
    const cancelando = acao === 'cancelar';
    if (cancelando && !aula.checkin) return;
    setBusy(true); setNotice(null); setError('');
    try {
      if (cancelando) {
        await api(`${path}/${aula.checkin!.id}`, { method: 'DELETE' });
        setNotice({aulaId:aula.id,mensagem: adicionalConfirmado(aula.id)
          ? 'Check-in cancelado. A cobrança continua em Financeiro › Aulas adicionais.'
          : 'Check-in cancelado.'});
      } else {
        await api(path, { method: 'PUT', body: '{}' });
        setNotice({aulaId:aula.id,mensagem:'Check-in registrado. Aguarde a confirmação do professor.'});
      }
      await load();
    } catch (error) {
      const current = await load();
      if (!current?.bloqueado) setError((error as Error).message);
    }
    finally { setBusy(false); }
  };
  const adicionalConfirmado=(id:string)=>data?.debitos?.some(item=>item.aulaId===id&&!item.canceladoEm&&item.statusPagamento!=='cancelado')??false;
  const confirmarAdicional=async()=>{
    if(!adicional||!data?.condicoesAdicionais||data.condicoesAdicionais.valorAulaAdicionalCentavos===null)return;
    setBusy(true);setError('');setNotice(null);
    try{await api(`${apiBase}/aulas/${adicional.id}/adicional`,{method:'POST',body:JSON.stringify({confirmo:true,valorEsperadoCentavos:data.condicoesAdicionais.valorAulaAdicionalCentavos,prazoEsperadoDias:data.condicoesAdicionais.prazoPagamentoDias})});setAdicional(null);setPage('adicionais');await load();setNotice({mensagem:'Aula adicional reservada. Faça o check-in na agenda.'});}
    catch(error){await load();setError((error as Error).message);}finally{setBusy(false);}
  };
  const nav = [{ id: 'agenda', label: 'Aulas e check-in', icon: CalendarDays }, { id: 'historico', label: 'Meus treinos', icon: CheckCircle2 }, {id:'tecnicas',label:'Técnicas da semana',icon:CheckCircle2}, {id:'ranking',label:'Ranking',icon:CheckCircle2}, { id: 'financeiro', label: 'Financeiro', icon: CreditCard }, { id: 'avisos', label: 'Comunicados', icon: User }, { id: 'perfil', label: 'Meu perfil', icon: User }];
  if(usuarioInstrutor)for(const [id,label] of [['alunos','Alunos'],['graduandos','Graduandos'],['aulas','Gerenciar treinos']] as const)if(paginaPermitida(usuarioInstrutor,id))nav.push({id:'docente:'+id,label,icon:CheckCircle2});
  const paginaAtiva = page === 'adicionais' ? 'financeiro' : page==='docente:turmas'?'docente:aulas':page;
  const itensMenu = nav.filter(item => {
    if (!response) return item.id === 'perfil';
    return true;
  });
  const historico = data?.aulas.filter(aula => aula.presenca || aula.checkin).sort((a, b) => (b.dataAula + b.horaInicio).localeCompare(a.dataAula + a.horaInicio)) ?? [];
  const aulasDoDia = data?.aulas.filter(aula => aula.dataAula === diaSelecionado) ?? [];
  const acaoAula = (aula: AulaAlunoView) => {
    if (aula.situacao === 'cancelada') return <span className="attendance-status is-absent">Aula cancelada</span>;
    if (aula.presenca) return <span className={`attendance-status ${aula.presenca.presente ? 'is-present' : 'is-absent'}`}>{aula.presenca.presente ? 'Presença confirmada' : 'Ausência registrada'}</span>;
    if (aula.checkin) return <div className="flex flex-col items-start gap-2">
      <span className="attendance-status unmarked"><Clock3 size={14}/>{aula.dataAula > dia ? 'Check-in antecipado registrado' : 'Aguardando confirmação'}</span>
      {podeCheckin && aula.dataAula >= dia && <Button variant="secondary" disabled={busy || loading || Boolean(error)} onClick={() => void checkin(aula, 'cancelar')}>Cancelar check-in</Button>}
    </div>;
    if (aula.dataAula < dia) return <span className="attendance-status unmarked">Aula encerrada</span>;

    const indisponivel = busy || loading || Boolean(error) || data?.debitoVencido;
    const aulaAdicionalReservada = adicionalConfirmado(aula.id);
    if (aula.limiteMensalAtingido && !aulaAdicionalReservada) {
      if (aula.origem !== 'grade' || data?.condicoesAdicionais?.valorAulaAdicionalCentavos == null) return <span className="attendance-status unmarked">Limite mensal atingido</span>;
      return <Button disabled={indisponivel} onClick={() => { setError(''); setAdicional(aula); }}>Reservar aula adicional</Button>;
    }
    if (!podeCheckin) return <span className="attendance-status unmarked">Check-in pelo aluno</span>;
    if (aula.limiteSemanalAtingido && !aula.liberacaoSemanal && !aulaAdicionalReservada) return <span className="attendance-status unmarked">Limite semanal atingido</span>;
    return <Button disabled={indisponivel} onClick={() => void checkin(aula)}>{aula.dataAula > dia ? 'Fazer check-in antecipado' : 'Fazer check-in'}</Button>;
  };
  return <div className="portal-shell portal-aluno"><header className="portal-header"><a className="brand" href="#" onClick={event => { event.preventDefault(); navegar('agenda'); }}><TatameMark/><div>tatame<small>{responsavel?'ALUNO ACOMPANHADO':'ÁREA DO ALUNO'}</small></div></a><div>
      <details className="portal-menu" ref={menuPortal}>
        <summary className="btn btn-secondary" aria-controls={menuId}><Menu size={18} aria-hidden="true"/><span className="portal-menu-label">Menu</span>{comunicadosPendentes.length > 0 && <span className="comunicados-contador" aria-label={`${comunicadosPendentes.length} comunicados aguardando confirmação`}>{comunicadosPendentes.length}</span>}</summary>
        <nav id={menuId} className="portal-nav portal-menu-nav" aria-label="Minha área">{itensMenu.map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => navegar(id)} aria-current={paginaAtiva === id ? 'page' : undefined} className={paginaAtiva === id ? 'active' : ''}><Icon size={18} aria-hidden="true"/>{label}{id==='avisos' && comunicadosPendentes.length > 0 && <span className="comunicados-contador" aria-label={`${comunicadosPendentes.length} aguardando confirmação`}>{comunicadosPendentes.length}</span>}</button>)}{onProfessorArea&&!usuarioInstrutor&&<button type="button" onClick={onProfessorArea}>Área do {funcaoDocente}</button>}<button type="button" className="portal-sair" onClick={onLogout}><LogOut size={18} aria-hidden="true"/>Sair da conta</button></nav>
      </details>
      <RefreshButton variant="ghost" className="portal-recarregar" disabled={loading} onRefresh={load} aria-label="Atualizar minha área"/></div></header>
    <main className="portal-main">
      {data && trocaFaixa && !adicional && <HomenagemFaixa key={chaveHomenagem} faixa={trocaFaixa.faixa}
        chaveVista={chaveHomenagem} nome={data.aluno.nome} responsavel={responsavel} onClose={()=>setFaixaVista(chaveHomenagem)}/>}
      {destaque && <section className="comunicados-destaque" aria-label="Comunicados aguardando confirmação">
        <Bell size={26} aria-hidden="true"/>
        <div>
          <h2>{comunicadosPendentes.length === 1 ? 'Você tem um comunicado para ler' : `Você tem ${comunicadosPendentes.length} comunicados para ler`}</h2>
          <strong>{destaque.titulo}</strong>
          <p>{destaque.mensagem}</p>
          <Button onClick={() => { setPage('avisos'); painelComunicados.current?.focus(); }}>Ler comunicados</Button>
        </div>
      </section>}
      {caixaComunicados.error && page !== 'avisos' && <div className="comunicados-consulta-erro" role="alert">
        <span>Não foi possível atualizar os comunicados.</span>
        <Button variant="secondary" onClick={() => void caixaComunicados.load()}>Tentar novamente</Button>
      </div>}
      {bloqueio && <div className="financial-overdue-banner" role="alert"><strong>Check-in bloqueado por mensalidade pendente</strong><p>{bloqueio.mensagem}</p></div>}
      {!bloqueio && <section className="portal-welcome portal-welcome-compact"><h1>Oss{data ? `, ${data.aluno.nome.trim().split(/\s+/)[0]}` : ''}!</h1>{data && <Belt value={data.aluno.faixa} grauId={data.aluno.grauId}/>}</section>}
      {data && data.aluno.dataNascimento.slice(5) === dia.slice(5) && <div className="portal-birthday"><PartyPopper size={28}/><div><strong>Hoje o tatame celebra a sua vida!</strong><p>{mensagemAniversario(data.aluno.nome, data.mensagemAniversario)}</p></div></div>}
      {data && <ResumoPlano uso={data.plano}/>}
      {data?.saldoMensal && <ResumoSaldoMensal saldo={data.saldoMensal} valorAdicionalCentavos={data.condicoesAdicionais?.valorAulaAdicionalCentavos}/>}
      {data?.debitoVencido&&<p className="portal-notice" role="alert">Você possui débito de aula adicional vencido. Regularize com a academia para fazer novos check-ins.</p>}<FormError message={error}/>{error && <Button variant="secondary" disabled={loading} onClick={() => void load()}>Tentar novamente</Button>}
      {notice&&!notice.aulaId&&<p className="portal-notice" role="status"><CheckCircle2 size={19}/>{notice.mensagem}</p>}
      {responsavel&&!podeCheckin&&<p className="portal-notice">O aluno possui celular próprio e faz o próprio check-in. Você acompanha os dados, débitos e comunicados.</p>}
      {paginaInstrutor&&usuarioInstrutor?<RecursosInstrutor key={`${paginaInstrutor}:${aulaChamada?.id??''}`} usuario={usuarioInstrutor} pagina={paginaInstrutor} aulaInicial={aulaChamada} onNavegar={destino=>navegar('docente:'+destino)} onAtualizarPortal={load}/>:page==='tecnicas'?<TecnicasAluno apiBase={apiBase}/>:page==='ranking' ? <RankingPage/> : page==='perfil' ? <>
        {responsavel ? data && <FotoPerfilEditor base={apiBase} titulo="Foto do aluno"/> : <><PerfilAluno onSaved={load}/><GraduacaoAluno apiBase={apiBase}/></>}
        <div className="mt-5"><Button variant="secondary" onClick={onLogout}><LogOut size={16} aria-hidden="true"/>Sair da conta</Button></div>
      </> : page === 'avisos' ? <div ref={painelComunicados} tabIndex={-1} aria-label="Mensagens da academia"><Comunicados base={apiBase} caixa={caixaComunicados}/></div> : paginaAtiva === 'financeiro' ?
        <FinanceiroAluno resposta={response} apiBase={apiBase} secao={page === 'adicionais' ? 'adicionais' : 'mensalidades'} onSecao={secao => setPage(secao === 'adicionais' ? 'adicionais' : 'financeiro')} loading={loading} onRefresh={() => void load()}/> :
        bloqueio ? <BloqueioFinanceiro bloqueio={bloqueio} loading={loading} onRefresh={() => void load()}/> : !data ? <Empty title={loading ? 'Preparando sua área…' : 'Não foi possível carregar seus dados'} description="Confira sua conexão e tente novamente."/> : <>
        {page === 'agenda' && <section className="portal-checkin" aria-labelledby="portal-checkin-titulo">
          <h2 id="portal-checkin-titulo">Aulas e check-in</h2>
          <DiasAulas dia={diaSelecionado} dataEmDestaque onChange={setDiaSelecionado} diasComAula={data.aulas.filter(aula => aula.situacao !== 'cancelada').map(aula => aula.dataAula)}/>
          <div className="portal-aulas">
            {aulasDoDia.map(aula => <article className={`card portal-aula ${aula.situacao === 'cancelada' ? 'is-cancelled' : ''}`} key={aula.id}>
              <div className="portal-aula-time">
                <div className="portal-aula-hora"><Clock3 size={18} aria-hidden="true"/><strong>{aula.horaInicio}</strong><span>– {aula.horaFim}</span></div>
              </div>
              <div className="portal-aula-info">
                <span className="eyebrow">{aula.origem === 'extra' ? (aula.turmaNome ? 'HORÁRIO EXTRA' : 'REGISTRO ANTERIOR') : 'GRADE DA TURMA'}</span>
                <h3>{tituloDaAula(aula)}</h3><CidadeTreino cidade={aula.cidade}/>
                {aula.liberacaoSemanal && <span className="attendance-status is-present">Aula extra autorizada</span>}
                <div className="portal-professores"><span>Professores:</span><ul aria-label="Professores da aula">{(aula.professores ?? [{nome:aula.professor}]).map((professor,index)=><li key={`${professor.nome}-${index}`} title={professor.nome}><AvatarFoto nome={professor.nome} src={professor.fotoUrl}/><span>{professor.nome}</span></li>)}</ul></div>
                {aula.turmaNome && aula.turmaNome !== aula.titulo && <p>{aula.turmaNome}</p>}
                {aula.situacao === 'cancelada' && <p className="portal-cancelled">Cancelada · {aula.motivoCancelamento}</p>}
              </div>
              <div className="portal-aula-action">
                {acaoAula(aula)}
                {usuarioInstrutor&&<Button variant="secondary" aria-expanded={aulaChamada?.id===aula.id} aria-controls={`chamada-agenda-${aula.id}`} onClick={()=>setAulaChamada(atual=>atual?.id===aula.id?undefined:{id:aula.id,dataAula:aula.dataAula})}>{aulaChamada?.id===aula.id?'Fechar presenças':'Ver alunos e marcar presença'}</Button>}
                {notice?.aulaId === aula.id && <p className="portal-checkin-retorno" role="status">{notice.mensagem}</p>}
              </div>
              {usuarioInstrutor&&aulaChamada?.id===aula.id&&<section className="portal-chamada-inline" id={`chamada-agenda-${aula.id}`} aria-label={`Presenças da aula ${aula.horaInicio}`}><RecursosInstrutor key={aula.id} usuario={usuarioInstrutor} pagina="presencas" somenteChamada aulaInicial={aulaChamada} onNavegar={()=>{}} onAtualizarPortal={load}/></section>}
              {!usuarioInstrutor&&aula.situacao === 'agendada' && aula.dataAula >= dia && <ParticipantesTreino participantes={aula.participantes}/>}
            </article>)}
          </div>
          {!aulasDoDia.length && <Empty title="Nenhum treino neste dia" description=""/>}
        </section>}
        {page === 'historico' && <section className="card portal-panel"><h2>Meus treinos</h2>{data.plano.limiteSemanal===null&&data.saldoMensal?.limiteMensal==null&&<p><strong>{contarAulasRealizadas(data.aulas,dia)}</strong> aulas realizadas</p>}{historico.length ? <div className="portal-history">{historico.map(aula => <div key={aula.id}><div><strong>{tituloDaAula(aula)}</strong><CidadeTreino cidade={aula.cidade}/><small>{dateLabel(aula.dataAula)} · {aula.horaInicio} – {aula.horaFim}</small></div><span className={`attendance-status ${aula.situacao === 'cancelada' ? 'is-absent' : aula.presenca ? aula.presenca.presente ? 'is-present' : 'is-absent' : 'unmarked'}`}>{aula.situacao === 'cancelada' ? 'Aula cancelada' : aula.presenca ? aula.presenca.presente ? 'Presente' : 'Ausente' : 'Aguardando confirmação'}</span></div>)}</div> : <Empty title="Seu histórico começa no próximo treino" description="Seus check-ins e confirmações aparecerão aqui."/>}{data.historicoAntigo.length > 0 && <><h3>Registros anteriores por modalidade</h3><p className="helper">Histórico preservado; esses registros não identificam uma aula da agenda.</p><div className="portal-history">{data.historicoAntigo.map(item => <div key={item.id}><div><strong>{item.tipoTreino}</strong><small>{dateLabel(item.dataTreino)}</small></div><Badge value={item.presente ? 'Presente' : 'Ausente'}/></div>)}</div></>}</section>}
      </>}
      {response&&<AvisoAniversariantes pausado={avisoCobranca||Boolean(adicional)||faixaPendente}/>}
      {avisoCobranca&&bloqueio&&<Modal title="Check-ins temporariamente bloqueados" onClose={()=>setAvisoCobranca(false)} closeOnBackdrop>
        <div className="financial-overdue-banner"><strong>Mensalidade pendente</strong><p>{bloqueio.mensagem}</p></div>
        <p>Os check-ins ficam desativados até a academia registrar a regularização. Você pode fechar este aviso; isso não libera o check-in.</p>
        <div className="form-actions"><Button onClick={()=>setAvisoCobranca(false)}>Entendi</Button></div>
      </Modal>}
      {adicional && data && <Modal title="Confirmar aula adicional" onClose={()=>{if(!busy)setAdicional(null);}}><p><strong>{nomeAulaPorHorario(adicional.horaInicio)}</strong> · {dateLabel(adicional.dataAula)}, às {adicional.horaInicio}</p><p>Valor: <strong>{money(data.condicoesAdicionais.valorAulaAdicionalCentavos ?? 0)}</strong>. Prazo: <strong>{data.condicoesAdicionais.prazoPagamentoDias} dia(s)</strong> a partir da confirmação.</p><p className="helper">Ao confirmar, você autoriza a geração deste débito. Depois da reserva, faça o check-in na agenda para avisar ao professor que pretende ir.</p><FormError message={error}/><div className="form-actions"><Button variant="secondary" disabled={busy} onClick={()=>setAdicional(null)}>Voltar</Button><Button disabled={busy||data.debitoVencido||data.condicoesAdicionais.valorAulaAdicionalCentavos===null} onClick={()=>void confirmarAdicional()}>Confirmar aula e gerar débito</Button></div></Modal>}
      {(loading || error) && <footer className="app-footer"><span>{loading ? 'Atualizando…' : 'Confira a conexão'}</span></footer>}
    </main></div>;
}
