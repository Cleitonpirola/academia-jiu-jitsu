import {ValorReaisInput} from '../components/ValorReaisInput';
import {formatarValorReais, valorReaisEmCentavos} from '../valor-reais';
import {RefreshButton} from '../components/RefreshButton';
import { usePreferenciasAcademia } from '../preferencias-academia';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import type { CondicoesAulaAdicional, DebitoAula } from '@tatame/shared';
import { Button, Field, FormError, Modal } from '../components';
import { api, money, today } from '../lib';
import { ListaDebitos } from '../components/DebitosAluno';

export function DebitosPage() {
  const {preferencias}=usePreferenciasAcademia();
  const initialized=useRef(false);
  const [rows,setRows]=useState<(DebitoAula&{alunoNome:string})[]|null>(null),[habilitado,setHabilitado]=useState(false),[valor,setValor]=useState(''),[prazo,setPrazo]=useState('3');
  const [ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[pagar,setPagar]=useState<DebitoAula|null>(null),[data,setData]=useState(today());
  const load=useCallback(async(reset=false)=>{try{const [debitos,config]=await Promise.all([api<(DebitoAula&{alunoNome:string})[]>('/debitos'),api<CondicoesAulaAdicional>('/debitos/configuracao')]);setRows(debitos);setReady(true);if(reset||!initialized.current){initialized.current=true;setHabilitado(config.valorAulaAdicionalCentavos!==null);setValor(config.valorAulaAdicionalCentavos===null?'':formatarValorReais(config.valorAulaAdicionalCentavos));setPrazo(String(config.prazoPagamentoDias));}}catch(error){setError((error as Error).message);}},[]);
  useEffect(()=>{void load(true);const refresh=()=>{if(!document.hidden)void load();};const timer=window.setInterval(refresh,30000);window.addEventListener('focus',refresh);return()=>{clearInterval(timer);window.removeEventListener('focus',refresh);};},[load]);
  const save=async(event:FormEvent)=>{event.preventDefault();setBusy(true);setError('');setNotice('');try{await api('/debitos/configuracao',{method:'PUT',body:JSON.stringify({valorAulaAdicionalCentavos:habilitado?valorReaisEmCentavos(valor,1,1_000_000):null,prazoPagamentoDias:Number(prazo)})});setNotice('Condições atualizadas para novas aulas adicionais. Débitos existentes foram preservados.');}catch(error){setError((error as Error).message);}finally{setBusy(false);}};
  const baixar=async(event:FormEvent)=>{event.preventDefault();if(!pagar)return;setBusy(true);setError('');try{await api('/debitos/'+pagar.id+'/pagamento',{method:'PATCH',body:JSON.stringify({dataPagamento:data})});setPagar(null);setNotice('Pagamento registrado manualmente.');await load();}catch(error){setError((error as Error).message);}finally{setBusy(false);}};
  return <><div className="page-heading"><div><h1>Débitos<span className="heading-dot">.</span></h1><p>Aulas adicionais</p></div><RefreshButton variant="secondary" disabled={busy} onRefresh={()=>{setError('');return load();}}>Atualizar débitos</RefreshButton></div>
    <FormError message={error}/>{notice&&<p className="portal-notice" role="status">{notice}</p>}
    {preferencias?.exibirControlePlanos&&<section className="card debito-card"><h2>Configuração da academia</h2><p className="helper">Configure o limite mensal na ficha de cada aluno. Esta tela controla as cobranças adicionais; o relatório de mensalidades continua separado.</p><form onSubmit={save}><fieldset className="turma-form-fields" disabled={busy||!ready}><label className="debito-toggle"><input type="checkbox" checked={habilitado} onChange={event=>setHabilitado(event.target.checked)}/>Permitir aulas adicionais pagas</label><div className="form-grid">{habilitado&&<Field label="Valor por aula adicional (R$)"><ValorReaisInput value={valor} onChange={setValor}/></Field>}<Field label="Prazo para pagamento (dias)"><input required type="number" min={1} max={90} step={1} value={prazo} onChange={event=>setPrazo(event.target.value)}/></Field></div><p className="helper">O prazo começa na confirmação. Preço e vencimento dos débitos existentes não mudam. Débito vencido bloqueia novos check-ins.</p></fieldset><div className="form-actions"><Button type="submit" disabled={busy||!ready}>Salvar condições</Button></div></form></section>}
    <section className="portal-panel"><h2>Débitos dos alunos</h2>{rows?<ListaDebitos itens={rows} onPagar={item=>{setPagar(item);setData(today());setError('');}}/>:<p>Carregando débitos…</p>}</section>
    {pagar&&<Modal title="Registrar pagamento" onClose={()=>{if(!busy)setPagar(null);}}><form onSubmit={baixar}><p>{pagar.motivo} · <strong>{money(pagar.valorCentavos)}</strong></p><p className="helper">Confirme somente após conferir que o pagamento foi recebido.</p><FormError message={error}/><Field label="Data do pagamento"><input required type="date" max={today()} value={data} onChange={event=>setData(event.target.value)}/></Field><div className="form-actions"><Button variant="secondary" disabled={busy} onClick={()=>setPagar(null)}>Cancelar</Button><Button type="submit" disabled={busy}>Confirmar pagamento recebido</Button></div></form></Modal>}
  </>;
}
