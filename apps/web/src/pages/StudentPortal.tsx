import { ParticipantesTreino } from '../components/ParticipantesTreino';
import {TecnicasAluno} from './TecnicasPage';
import {RankingPage} from './RankingPage';
import {FotoPerfilEditor} from '../components/FotoPerfil';
import {DiasAulas} from '../components/DiasAulas';
import { nomeAulaPorHorario } from '../nome-aula';
import { contarAulasRealizadas } from '../treinos-realizados';
import { GraduacaoAluno } from '../components/GraduacaoAluno';
import { telefoneLabel } from '../telefone';
import { Comunicados } from '../components/Comunicados';
import { useComunicados } from '../use-comunicados';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Bell, CalendarDays, CheckCircle2, Clock3, CreditCard, DollarSign, LogOut, Menu, RefreshCw, User, PartyPopper } from 'lucide-react';
import type { AulaAlunoView, RespostaPortalAluno } from '@tatame/shared';
import { Badge, Belt, Button, Empty, FormError, Field, Modal, Person } from '../components';
import { api, dateLabel, money, today } from '../lib';
import { mensagemAniversario } from '../aniversarios';
import { BloqueioFinanceiro } from '../components/BloqueioFinanceiro';
import { ResumoPlano } from '../components/ResumoPlano';
import { ResumoSaldoMensal } from '../components/SaldoMensalAluno';
import { DebitosAluno } from '../components/DebitosAluno';
import { PerfilAluno } from '../components/PerfilAluno';
import { CidadeTreino } from '../components/CidadeTreino';

function tituloDaAula(aula: AulaAlunoView) {
  return aula.origem === 'extra' ? aula.titulo : nomeAulaPorHorario(aula.horaInicio);
}

export function StudentPortal({ onLogout, apiBase='/portal', responsavel=false, podeCheckin=true }: { onLogout: () => void; apiBase?:string; responsavel?:boolean; podeCheckin?:boolean }) {
  const [response, setResponse] = useState<RespostaPortalAluno | null>(null);
  const data = response && !response.bloqueado ? response : null;
  const bloqueio = response?.bloqueado ? response : null;
  const [error, setError] = useState('');
  const [notice, setNotice] = useState<{mensagem:string; aulaId?:string}|null>(null);
  const [page, setPage] = useState('agenda');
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
  const [mostrarProximas, setMostrarProximas] = useState(false);
  const agendaId = useId();
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [adicional,setAdicional] = useState<AulaAlunoView|null>(null);
  const [cancelamento, setCancelamento] = useState<AulaAlunoView | null>(null);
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
    } catch (error) { if (id === sequence.current) { setResponse(null); setNotice(null); setError((error as Error).message); } }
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
        setCancelamento(null);
        setNotice({aulaId:aula.id,mensagem:'Check-in cancelado.'});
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
    try{await api(`${apiBase}/aulas/${adicional.id}/adicional`,{method:'POST',body:JSON.stringify({confirmo:true,valorEsperadoCentavos:data.condicoesAdicionais.valorAulaAdicionalCentavos,prazoEsperadoDias:data.condicoesAdicionais.prazoPagamentoDias})});setAdicional(null);setPage('debitos');await load();setNotice({mensagem:'Aula adicional reservada. Consulte a cobrança em Débitos e faça o check-in na agenda.'});}
    catch(error){await load();setError((error as Error).message);}finally{setBusy(false);}
  };
  const nav = [{ id: 'agenda', label: 'Aulas e check-in', icon: CalendarDays }, { id: 'historico', label: 'Meus treinos', icon: CheckCircle2 }, {id:'tecnicas',label:'Técnicas da semana',icon:CheckCircle2}, {id:'ranking',label:'Ranking',icon:CheckCircle2}, { id: 'mensalidades', label: 'Mensalidades', icon: DollarSign }, { id: 'debitos', label: 'Débitos', icon: CreditCard }, { id: 'avisos', label: 'Comunicados', icon: User }, { id: 'perfil', label: 'Meu perfil', icon: User }];
  const historico = data?.aulas.filter(aula => aula.presenca || aula.checkin).sort((a, b) => (b.dataAula + b.horaInicio).localeCompare(a.dataAula + a.horaInicio)) ?? [];
  const pendentes = data?.aulas.filter(aula => aula.checkin && !aula.presenca && aula.situacao !== 'cancelada').length ?? 0;
  const selected = data?.aulas.filter(aula => mostrarProximas ? aula.dataAula >= dia : aula.dataAula === diaSelecionado) ?? [];
  const acaoAula = (aula: AulaAlunoView) => {
    if (aula.situacao === 'cancelada') return <span className="attendance-status is-absent">Aula cancelada</span>;
    if (aula.presenca) return <span className={`attendance-status ${aula.presenca.presente ? 'is-present' : 'is-absent'}`}>{aula.presenca.presente ? 'Presença confirmada' : 'Ausência registrada'}</span>;
    if (aula.checkin) return <div className="flex flex-col items-start gap-2">
      <span className="attendance-status unmarked"><Clock3 size={14}/>{aula.dataAula > dia ? 'Check-in antecipado registrado' : 'Aguardando confirmação'}</span>
      {podeCheckin && aula.dataAula >= dia && <Button variant="secondary" disabled={busy || loading || Boolean(error)} onClick={() => setCancelamento(aula)}>Cancelar check-in</Button>}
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
  return <div className="portal-shell portal-aluno"><header className="portal-header"><a className="brand" href="#" onClick={event => { event.preventDefault(); navegar('agenda'); }}><span className="brand-mark">t</span><div>tatame<small>{responsavel?'ALUNO ACOMPANHADO':'ÁREA DO ALUNO'}</small></div></a><div>
      {(data || bloqueio) && <details className="portal-menu" ref={menuPortal}>
        <summary className="btn btn-secondary" aria-controls={menuId}><Menu size={18} aria-hidden="true"/><span className="portal-menu-label">Menu</span>{comunicadosPendentes.length > 0 && <span className="comunicados-contador" aria-label={`${comunicadosPendentes.length} comunicados aguardando confirmação`}>{comunicadosPendentes.length}</span>}</summary>
        <nav id={menuId} className="portal-nav portal-menu-nav" aria-label="Minha área">{nav.filter(item=>!bloqueio||item.id==='tecnicas'||item.id==='debitos'||item.id==='avisos'||(!responsavel&&item.id==='perfil')).map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => navegar(id)} aria-current={page === id ? 'page' : undefined} className={page === id ? 'active' : ''}><Icon size={18} aria-hidden="true"/>{label}{id==='avisos' && comunicadosPendentes.length > 0 && <span className="comunicados-contador" aria-label={`${comunicadosPendentes.length} aguardando confirmação`}>{comunicadosPendentes.length}</span>}</button>)}</nav>
      </details>}
      <Button variant="ghost" className="portal-recarregar" disabled={loading} onClick={() => void load()} aria-label="Atualizar minha área"><RefreshCw size={17}/></Button><Button variant="secondary" onClick={onLogout}><LogOut size={16} aria-hidden="true"/><span className="portal-logout-label">Sair</span></Button></div></header>
    <main className="portal-main">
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
      {!bloqueio && <section className="portal-welcome portal-welcome-compact"><h1>Oss{data ? `, ${data.aluno.nome.trim().split(/\s+/)[0]}` : ''}!</h1>{data && <Belt value={data.aluno.faixa} grauId={data.aluno.grauId}/>}</section>}
      {data && data.aluno.dataNascimento.slice(5) === dia.slice(5) && <div className="portal-birthday"><PartyPopper size={28}/><div><strong>Hoje o tatame celebra você!</strong><p>{mensagemAniversario(data.aluno.nome)}</p></div></div>}
      {data && <ResumoPlano uso={data.plano}/>}
      {data?.saldoMensal && <ResumoSaldoMensal saldo={data.saldoMensal} valorAdicionalCentavos={data.condicoesAdicionais?.valorAulaAdicionalCentavos}/>}
      {data?.debitoVencido&&<p className="portal-notice" role="alert">Você possui débito de aula adicional vencido. Regularize com a academia para fazer novos check-ins.</p>}<FormError message={error}/>{error && <Button variant="secondary" disabled={loading} onClick={() => void load()}>Tentar novamente</Button>}
      {notice&&!notice.aulaId&&<p className="portal-notice" role="status"><CheckCircle2 size={19}/>{notice.mensagem}</p>}
      {responsavel&&!podeCheckin&&<p className="portal-notice">O aluno possui celular próprio e faz o próprio check-in. Você acompanha os dados, débitos e comunicados.</p>}
      {page==='tecnicas'?<TecnicasAluno apiBase={apiBase}/>:page==='ranking'&&!bloqueio ? <RankingPage/> : page==='perfil'&&responsavel ? <FotoPerfilEditor base={apiBase} titulo="Foto do aluno"/> : page==='perfil'&&!responsavel ? <><PerfilAluno onSaved={load}/><GraduacaoAluno apiBase={apiBase}/></> : page === 'avisos' ? <div ref={painelComunicados} tabIndex={-1} aria-label="Mensagens da academia"><Comunicados base={apiBase} caixa={caixaComunicados}/></div> : page === 'debitos' ? <DebitosAluno apiBase={apiBase}/> : bloqueio ? <BloqueioFinanceiro bloqueio={bloqueio} loading={loading} onRefresh={() => void load()}/> : !data ? <Empty title={loading ? 'Preparando sua área…' : 'Não foi possível carregar seus dados'} description="Confira sua conexão e tente novamente."/> : <>
        {page === 'agenda' && <section className="portal-checkin" aria-labelledby="portal-checkin-titulo">
          <div className="portal-checkin-cabecalho">
            <h2 id="portal-checkin-titulo">Check-in</h2>
            <Button variant="secondary" aria-expanded={mostrarProximas} aria-controls={agendaId} onClick={() => setMostrarProximas(aberta => !aberta)}>
              {mostrarProximas ? 'Recolher próximas aulas' : 'Ver próximas aulas'}
            </Button>
          </div>
          <DiasAulas dia={mostrarProximas ? '' : diaSelecionado} onChange={valor => {
            setDiaSelecionado(valor);
            setMostrarProximas(false);
          }} diasComAula={data.aulas.filter(a => a.situacao !== 'cancelada').map(a => a.dataAula)}/>
          <div id={agendaId}>
            <div className="portal-aulas">
              {selected.map(aula => <article className={`card portal-aula ${aula.situacao === 'cancelada' ? 'is-cancelled' : ''}`} key={aula.id}>
                <div className="portal-aula-time"><CalendarDays size={19}/><strong>{dateLabel(aula.dataAula)}</strong><span>{aula.horaInicio} – {aula.horaFim}</span></div>
                <div className="portal-aula-info">
                  <span className="eyebrow">{aula.origem === 'extra' ? (aula.turmaNome ? 'HORÁRIO EXTRA' : 'REGISTRO ANTERIOR') : 'GRADE DA TURMA'}</span>
                  <h3>{tituloDaAula(aula)}</h3><CidadeTreino cidade={aula.cidade}/>
                  {aula.liberacaoSemanal && <span className="attendance-status is-present">Aula extra autorizada</span>}
                  <p>{aula.professor} {aula.turmaNome && aula.turmaNome !== aula.titulo ? `· ${aula.turmaNome}` : ''}</p>
                  {aula.situacao === 'cancelada' && <p className="portal-cancelled">Cancelada · {aula.motivoCancelamento}</p>}
                </div>
                <div className="portal-aula-action">
                  {acaoAula(aula)}
                  {notice?.aulaId === aula.id && <p className="portal-checkin-retorno" role="status">{notice.mensagem}</p>}
                </div>
                {aula.situacao === 'agendada' && aula.dataAula >= dia && <ParticipantesTreino participantes={aula.participantes}/>}
              </article>)}
            </div>
            {!selected.length && <Empty title={mostrarProximas ? 'Nenhum próximo treino publicado' : 'Nenhum treino neste dia'} description=""/>}
          </div>
          {pendentes > 0 && <div className="portal-agenda-actions"><small>{pendentes} {pendentes === 1 ? 'check-in aguardando confirmação' : 'check-ins aguardando confirmação'}</small></div>}
        </section>}
        {page === 'historico' && <section className="card portal-panel"><h2>Meus treinos</h2>{data.plano.limiteSemanal===null&&data.saldoMensal?.limiteMensal==null&&<p><strong>{contarAulasRealizadas(data.aulas,dia)}</strong> aulas realizadas</p>}<p className="helper">Check-ins pendentes não contam como presença. Mais de uma aula no dia aparece separadamente.</p>{historico.length ? <div className="portal-history">{historico.map(aula => <div key={aula.id}><div><strong>{tituloDaAula(aula)}</strong><CidadeTreino cidade={aula.cidade}/><small>{dateLabel(aula.dataAula)} · {aula.horaInicio} – {aula.horaFim}</small></div><span className={`attendance-status ${aula.situacao === 'cancelada' ? 'is-absent' : aula.presenca ? aula.presenca.presente ? 'is-present' : 'is-absent' : 'unmarked'}`}>{aula.situacao === 'cancelada' ? 'Aula cancelada' : aula.presenca ? aula.presenca.presente ? 'Presente' : 'Ausente' : 'Aguardando confirmação'}</span></div>)}</div> : <Empty title="Seu histórico começa no próximo treino" description="Seus check-ins e confirmações aparecerão aqui."/>}{data.historicoAntigo.length > 0 && <><h3>Registros anteriores por modalidade</h3><p className="helper">Histórico preservado; esses registros não identificam uma aula da agenda.</p><div className="portal-history">{data.historicoAntigo.map(item => <div key={item.id}><div><strong>{item.tipoTreino}</strong><small>{dateLabel(item.dataTreino)}</small></div><Badge value={item.presente ? 'Presente' : 'Ausente'}/></div>)}</div></>}</section>}
        {page === 'mensalidades' && <section className="card portal-panel"><h2>Minhas mensalidades</h2>{data.aluno.bolsista && <p className="helper">Você tem bolsa ativa e está isento da mensalidade.</p>}<p className="helper">Consulte as cobranças e pagamentos registrados pela academia. Pagamentos online ainda não estão disponíveis.</p>{data.mensalidades.length ? <div className="portal-history">{data.mensalidades.map(item => <div key={item.id}><div><strong>{money(item.valorCentavos)} · {item.competencia.split('-').reverse().join('/')}</strong><small>Vencimento: {dateLabel(item.dataVencimento)}{item.dataPagamento ? ` · Pago em ${dateLabel(item.dataPagamento)}` : ''}</small></div><Badge value={item.status}/></div>)}</div> : <Empty title="Nenhuma mensalidade registrada" description="As cobranças cadastradas pela academia aparecerão aqui."/>}</section>}
        {page === 'perfil' && <section className="card portal-panel"><h2>Meu perfil</h2><Person name={data.aluno.nome} secondary={data.aluno.email.endsWith('@cadastro.invalid')?'Sem e-mail próprio':data.aluno.email}/><dl className="detail-grid"><div><dt>Telefone</dt><dd>{telefoneLabel(data.aluno.telefone)}</dd></div><div><dt>Nascimento</dt><dd>{dateLabel(data.aluno.dataNascimento)}</dd></div><div><dt>Matrícula</dt><dd>{dateLabel(data.aluno.dataMatricula)}</dd></div><div><dt>Faixa</dt><dd><Belt value={data.aluno.faixa}/></dd></div></dl><p className="helper">Precisa corrigir seu cadastro ou recuperar o acesso? Converse com a academia.</p></section>}
      </>}
      {adicional && data && <Modal title="Confirmar aula adicional" onClose={()=>{if(!busy)setAdicional(null);}}><p><strong>{nomeAulaPorHorario(adicional.horaInicio)}</strong> · {dateLabel(adicional.dataAula)}, às {adicional.horaInicio}</p><p>Valor: <strong>{money(data.condicoesAdicionais.valorAulaAdicionalCentavos ?? 0)}</strong>. Prazo: <strong>{data.condicoesAdicionais.prazoPagamentoDias} dia(s)</strong> a partir da confirmação.</p><p className="helper">Ao confirmar, você autoriza a geração deste débito. Depois da reserva, faça o check-in na agenda para avisar ao professor que pretende ir.</p><FormError message={error}/><div className="form-actions"><Button variant="secondary" disabled={busy} onClick={()=>setAdicional(null)}>Voltar</Button><Button disabled={busy||data.debitoVencido||data.condicoesAdicionais.valorAulaAdicionalCentavos===null} onClick={()=>void confirmarAdicional()}>Confirmar aula e gerar débito</Button></div></Modal>}
      {cancelamento && data && <Modal title="Cancelar check-in?" onClose={() => { if (!busy) setCancelamento(null); }}>
        <p>Treino de {dateLabel(cancelamento.dataAula)}, às {cancelamento.horaInicio}. Seu nome sairá da lista de check-ins desta aula.</p><CidadeTreino cidade={cancelamento.cidade}/>
        {adicionalConfirmado(cancelamento.id) && <p className="helper">A cobrança da aula adicional continua em Débitos.</p>}
        <FormError message={error}/>
        <div className="form-actions">
          <Button variant="secondary" disabled={busy} onClick={() => setCancelamento(null)}>Voltar</Button>
          <Button variant="danger" disabled={busy || loading} onClick={() => void checkin(cancelamento, 'cancelar')}>Confirmar cancelamento</Button>
        </div>
      </Modal>}
      <footer className="app-footer"><span>Tatame · Área do aluno</span>{(loading || error) && <span>{loading ? 'Atualizando…' : 'Confira a conexão'}</span>}</footer>
    </main></div>;
}
