import {historicoGraduacao} from '../historico-graduacao';
import {RefreshButton} from './RefreshButton';
import { useCallback, useContext, useEffect, useRef, useState, type FormEvent } from 'react';
import { intervaloIdades, type Aluno, type MetaGraduacao, type ProgressoGraduacao } from '@tatame/shared';
import { Award, Bell, ChevronDown, History } from 'lucide-react';
import { Belt, Button, Field, FormError, Modal } from '../components';
import { api, dateLabel, today } from '../lib';
import { SeletorGraduacao } from './SeletorGraduacao';
import { StoreContext } from '../store';
import { nomeGrau, useGraduacoes } from '../graduacoes';

function Meta({title,meta}:{title:string;meta:MetaGraduacao}){
  return <div className={'graduacao-meta '+(meta.apto?'is-ready':'')}><strong>{title}</strong><p>{meta.aulasNecessarias===null?'Sem meta de aulas configurada':meta.aulasRestantes?`${meta.aulasRestantes===1?'Falta 1 aula confirmada':'Faltam '+meta.aulasRestantes+' aulas confirmadas'} (meta: ${meta.aulasNecessarias}).`:`Meta de ${meta.aulasNecessarias} aulas atingida.`}</p><small>{meta.apto?'Critérios atingidos · aguardando confirmação do mestre':'Aguardando os requisitos e os graus anteriores.'}</small></div>;
}
export function GraduacaoAluno({alunoId,apiBase='/portal',onUpdated,modo='ficha',somenteConsulta=false}:{alunoId?:string;apiBase?:string;onUpdated?:(aluno:Aluno)=>void;somenteConsulta?:boolean;modo?:'ficha'|'ajuste'|'graduandos'}){
  const store=useContext(StoreContext),catalogo=useGraduacoes(),admin=Boolean(alunoId),base=alunoId?`/alunos/${alunoId}/graduacao`:apiBase+'/graduacao';
  const [data,setData]=useState<ProgressoGraduacao|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[notice,setNotice]=useState('');
  const [ajuste,setAjuste]=useState(false),[form,setForm]=useState({versao:0,faixa:'',faixaId:'',grauId:null as string|null,grauNumero:undefined as number|undefined,dataInicioFaixa:'',aulasAnteriores:0});
  const [confirmar,setConfirmar]=useState<{tipo:'grau'|'faixa';versao:number;regraAssinatura:string;rotulo:string}|null>(null);
  const [erroConsulta,setErroConsulta]=useState('');
  const leitura=useRef(0);
  const load=useCallback(async()=>{const atual=++leitura.current;setLoading(true);try{const result=await api<ProgressoGraduacao>(base);if(atual===leitura.current){setData(result);setErroConsulta('');}}catch(e){if(atual===leitura.current)setErroConsulta((e as Error).message);}finally{if(atual===leitura.current)setLoading(false);}},[base]);
  useEffect(()=>{void load();},[load,store?.revision]);
  useEffect(()=>{const refresh=()=>{if(!document.hidden)void load();};const timer=setInterval(refresh,30000);window.addEventListener('focus',refresh);return()=>{clearInterval(timer);window.removeEventListener('focus',refresh);};},[load]);
  const run=async(body:unknown,signal=false)=>{
    setBusy(true);setError('');setNotice('');
    try {
      const result=await api<ProgressoGraduacao>(base+(signal?'/solicitacao':''),{method:'POST',body:JSON.stringify(body)});
      leitura.current++;
      setLoading(false);setData(result);setErroConsulta('');setAjuste(false);setConfirmar(null);
      setNotice(signal?'Professor avisado. A graduação depende da revisão dele.':'Graduação registrada no histórico.');
      if(admin&&onUpdated) {
        try { onUpdated(await api<Aluno>('/alunos/'+alunoId)); }
        catch { setNotice('Graduação salva. Reabra a ficha para atualizar os dados do aluno.'); }
      }
      if(admin) await Promise.all([catalogo?.reload(),store?.reload()]);
    }catch(e){setError((e as Error).message);}
    finally{setBusy(false);}
  };
  const openAjuste=()=>{if(!data)return;const faixa=catalogo?.faixas.find(f=>f.nome===data.faixa);setForm({versao:data.estado?.versao??0,faixa:data.faixa,faixaId:faixa?.id??'',grauId:faixa?.graus.find(g=>g.numero===data.grauAtual)?.id??null,grauNumero:undefined,dataInicioFaixa:data.estado?.dataInicioFaixa??'',aulasAnteriores:data.estado?.aulasAnteriores??0});setError('');setAjuste(true);};
  const saveAjuste=(e:FormEvent)=>{e.preventDefault();void run({tipo:'ajuste',versao:form.versao,faixaId:form.faixaId,grauId:form.grauId,grauNumero:form.grauNumero,dataInicioFaixa:form.dataInicioFaixa,aulasAnteriores:form.aulasAnteriores});};
  const mudarGraduacao = (faixa:string, grauId:string|null, grauNumero?:number) => {
    const faixaId=catalogo?.faixas.find(item=>item.nome===faixa)?.id??'';
    setForm(anterior => ({
      ...anterior, faixa, faixaId, grauId, grauNumero,
      ...(anterior.faixaId===faixaId ? {} : {
        dataInicioFaixa:faixa===data?.faixa ? data.estado?.dataInicioFaixa??'' : '',
        aulasAnteriores:faixa===data?.faixa ? data.estado?.aulasAnteriores??0 : 0,
      }),
    }));
  };
  const modalAjuste = ajuste ? <Modal wide title="Registrar graduação do aluno" onClose={()=>{if(!busy)setAjuste(false);}}><form onSubmit={saveAjuste}><FormError message={error}/>{modo !== 'graduandos' && <p className="helper aula-form-note">Use a graduação e a data reais. A alteração será registrada automaticamente no histórico. Aulas anteriores devem ser somente as que ainda não constam na chamada do sistema.</p>}<fieldset className="turma-form-fields" disabled={busy}><div className="form-grid"><SeletorGraduacao faixa={form.faixa} grauId={form.grauId} grauNumero={form.grauNumero} onChange={mudarGraduacao}/><Field label="Data de início nesta faixa"><input required type="date" min="1900-01-01" max={today()} value={form.dataInicioFaixa} onChange={e=>setForm(v=>({...v,dataInicioFaixa:e.target.value}))}/></Field><Field label="Aulas anteriores não registradas"><input required type="number" min={0} max={100000} value={form.aulasAnteriores} onChange={e=>setForm(v=>({...v,aulasAnteriores:Number(e.target.value)}))}/></Field></div></fieldset><div className="form-actions"><Button variant="secondary" disabled={busy} onClick={()=>setAjuste(false)}>Cancelar</Button><Button type="submit" disabled={busy||!form.faixaId}>{busy?'Salvando…':'Registrar graduação'}</Button></div></form></Modal> : null;
  if(modo==='ajuste') return <section className="student-access">
    <div className="graduacao-actions">
      <strong>Faixa atual</strong>
      {data&&<Belt value={data.faixa} grauNumero={data.grauAtual}/>}
      <Button variant="secondary" disabled={!data||busy} onClick={openAjuste}>Alterar faixa ou grau</Button>
    </div>
    {loading&&!data&&<p className="helper">Carregando graduação…</p>}
    {!data&&!loading&&erroConsulta&&<RefreshButton variant="ghost" onRefresh={load}>Recarregar graduação</RefreshButton>}
    {!ajuste&&<FormError message={error||erroConsulta}/>}
    {notice&&<p className="helper" role="status">{notice}</p>}
    {modalAjuste}
  </section>;
  const acoesPromocao = data && <>
    {data.metaGrau && (modo !== 'graduandos' || data.metaGrau.apto) && <Button disabled={busy || !data.metaGrau.apto} onClick={() => setConfirmar({ tipo:'grau', versao:data.estado!.versao, regraAssinatura:data.regraAssinatura!, rotulo:`Conceder o ${data.proximoGrau}º grau` })}>
      {modo === 'graduandos' ? `Conceder ${data.proximoGrau}º grau` : 'Adicionar próximo grau'}
    </Button>}
    {data.metaFaixa && (modo !== 'graduandos' || data.metaFaixa.apto) && <Button disabled={busy || !data.metaFaixa.apto} onClick={() => setConfirmar({ tipo:'faixa', versao:data.estado!.versao, regraAssinatura:data.regraAssinatura!, rotulo:`Promover para a faixa ${data.proximaFaixa}` })}>
      Promover para {data.proximaFaixa}
    </Button>}
  </>;
  const modalConfirmar = confirmar && <Modal title="Confirmar graduação" onClose={() => { if (!busy) setConfirmar(null); }}>
    <p className="confirm-text">{confirmar.rotulo} para {data?.nome}?</p>
    {modo !== 'graduandos' && <p className="helper">A alteração será registrada no histórico. Os critérios e a versão da graduação serão conferidos novamente ao confirmar.</p>}
    <FormError message={error}/>
    <div className="form-actions">
      <Button variant="secondary" disabled={busy} onClick={() => setConfirmar(null)}>Voltar</Button>
      <Button disabled={busy} onClick={() => { const {rotulo, ...body} = confirmar; void run(body); }}>{busy ? 'Registrando…' : 'Confirmar promoção'}</Button>
    </div>
  </Modal>;
  if(modo==='graduandos') return <>
    {erroConsulta ? <><FormError message={erroConsulta}/><Button variant="secondary" disabled={loading} onClick={() => void load()}>Tentar novamente</Button></> : !data ? <p role="status">Carregando graduação…</p> : <>
      <div className="graduandos-meta"><Belt value={data.faixa} grauNumero={data.grauAtual} mostrarGrau={false}/><span>{data.grauAtual === null ? 'Grau não informado' : nomeGrau(data.grauAtual)}</span></div>
      <div className="graduandos-editar-acoes">
        {acoesPromocao}
        <Button variant="secondary" disabled={busy} onClick={openAjuste}>Alterar faixa ou grau</Button>
      </div>
    </>}
    {notice && <p className="portal-notice" role="status">{notice}</p>}
    {modalAjuste}
    {modalConfirmar}
  </>;
  const historico=data?historicoGraduacao(data):[];
  const pronto=Boolean(data?.metaGrau?.apto||data?.metaFaixa?.apto);
  return <section className="card portal-panel graduacao-aluno"><div className="portal-section-heading"><div><h2><Award size={18}/> {admin?'Evolução da graduação':'Minha trajetória'}</h2></div><RefreshButton variant="ghost" disabled={busy||loading} onRefresh={load}>Atualizar</RefreshButton></div><FormError message={error||erroConsulta}/>{notice&&<p className="portal-notice" role="status">{notice}</p>}
    {!data?<p className="helper">{loading?'Carregando evolução…':'Não foi possível carregar a evolução.'}</p>:<><div className="graduacao-resumo"><Belt value={data.faixa} grauNumero={data.grauAtual} mostrarGrau={false}/><strong>{data.grauAtual===null?'Grau ainda não informado':nomeGrau(data.grauAtual)}</strong><span>{data.estado?`Nesta faixa desde ${dateLabel(data.estado.dataInicioFaixa)}`:'Data de início na faixa ainda não informada'}</span></div>
    {!data.estado&&<p className="portal-notice">{admin?'Defina o ponto de partida com a data real de início na faixa. Cadastros antigos não foram preenchidos automaticamente.':'O professor precisa informar o ponto de partida da sua graduação para liberar o acompanhamento.'}</p>}
    {admin&&!data.regra&&<p className="helper aula-form-note">Não há regra de evolução aplicável à faixa e à idade atual do aluno. A academia pode conferir a configuração.</p>}
    {admin&&data.regra?.idadeMinima!=null&&<p className="helper">Regra aplicada: {intervaloIdades(data.regra.idadeMinima,data.regra.idadeMaxima)}.</p>}
    {data.estado&&<><div className="graduacao-contagem"><strong>{data.aulasTotal} aulas nesta faixa</strong><span>{data.aulasConfirmadas} confirmadas no sistema + {data.aulasAnteriores} anteriores reconhecidas pelo mestre.</span></div><div className="graduacao-metas">{data.metaGrau&&<Meta title={`Próximo objetivo: ${data.proximoGrau}º grau`} meta={data.metaGrau}/>}{data.metaFaixa&&<Meta title={`Próxima faixa: ${data.proximaFaixa}`} meta={data.metaFaixa}/>}</div></>}
    {data.solicitacaoPendente&&<p className="portal-notice" role="status">{admin?'O aluno sinalizou que atingiu os critérios e pediu revisão da graduação.':'Seu aviso ao professor está registrado. Aguarde a revisão da graduação.'}</p>}
    {!somenteConsulta&&(admin?<div className="graduacao-actions"><Button variant="secondary" disabled={busy} onClick={openAjuste}>{data.estado?'Ajustar graduação':'Definir ponto de partida'}</Button>{acoesPromocao}</div>:<Button variant="secondary" disabled={busy||!pronto||data.solicitacaoPendente} onClick={()=>void run({versao:data.estado!.versao},true)}><Bell size={15}/>{data.solicitacaoPendente?'Professor avisado':'Sinalizar ao professor'}</Button>)}
    <details className="graduacao-historico-painel">
      <summary><History size={20} aria-hidden="true"/><span className="graduacao-historico-titulo"><strong>Alterações de faixa e grau</strong><small>{historico.length} {historico.length===1?'registro':'registros'}</small></span><span className="graduacao-historico-toggle"><span className="historico-abrir">Ver histórico</span><span className="historico-fechar">Recolher</span><ChevronDown size={18} aria-hidden="true"/></span></summary>
      <div className="graduacao-historico">{historico.map(registro=><article key={registro.id}>
        <span className={'graduacao-evento-tipo evento-'+registro.tipo}>{registro.tipo==='grau'?'Grau recebido':registro.tipo==='faixa'?'Faixa recebida':registro.tipo==='cadastro'?'Graduação atual':'Cadastro ajustado'}</span>
        <strong>{registro.faixa} · {registro.grau===null?'Grau não informado':nomeGrau(registro.grau)}</strong>
        {registro.registradoEm?<time dateTime={registro.registradoEm}>{new Date(registro.registradoEm).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'})}</time>:<span>Sem data de registro</span>}
      </article>)}</div>
    </details></>}

    {!!data?.historicoFaixas?.length && <details className="graduacao-historico-painel">
      <summary><History size={20} aria-hidden="true"/><span className="graduacao-historico-titulo"><strong>Histórico de aulas por faixa</strong><small>{data.historicoFaixas.length} {data.historicoFaixas.length===1?'registro':'registros'}</small></span><span className="graduacao-historico-toggle"><span className="historico-abrir">Ver histórico</span><span className="historico-fechar">Recolher</span><ChevronDown size={18} aria-hidden="true"/></span></summary>
      <div className="graduacao-historico">
        {data.historicoFaixas.map(registro => <article key={registro.eventoId}>
          <strong>{registro.faixa} · {registro.aulasTotal} {registro.aulasTotal === 1 ? 'aula' : 'aulas'}</strong>
          <span>{registro.tipo === 'faixa' ? 'Até a troca de faixa' : 'Até o ajuste do cadastro'} em {new Date(registro.registradoEm).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })}{registro.grau === null ? '' : registro.grau === 0 ? ' · Sem graus' : ` · ${registro.grau}º grau`}</span>
          {registro.dataInicio && <span>Início na faixa em {dateLabel(registro.dataInicio)} · {registro.aulasConfirmadas} confirmadas na chamada + {registro.aulasAnteriores} anteriores</span>}
        </article>)}
      </div>
    </details>}

    {modalAjuste}
    {modalConfirmar}
  </section>;
}
