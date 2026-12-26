import {useCallback,useEffect,useState,type FormEvent} from 'react';
import {Button,Field,FormError} from '../components';
import {SelecionarAluno} from './SelecionarAluno';
import {api} from '../lib';
type Config={ativo:boolean;horario:string;autorizacoes:Record<string,string>;servidorHabilitado?:boolean};
type Candidato={id:string;nome:string;telefones:string[]};
type Modelo={nome:string;situacao:string;categoria:string|null;aprovado:boolean};
type Disparo={id:string;referenciaAluno:string;data:string;situacao:string;motivo:string|null};
const rota='/configuracoes/whatsapp/aniversarios';
export function ConfiguracaoAniversarios({textoPendente}:{textoPendente:boolean}){
  const [config,setConfig]=useState<Config|null>(null),[candidatos,setCandidatos]=useState<Candidato[]>([]);
  const [modelo,setModelo]=useState<Modelo|null>(null),[historico,setHistorico]=useState<Disparo[]>([]);
  const [selecionado,setSelecionado]=useState(''),[telefone,setTelefone]=useState(''),[consentimento,setConsentimento]=useState(false);
  const [dirty,setDirty]=useState(false),[confirmado,setConfirmado]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
  const carregar=useCallback(async()=>{
    try{const [c,a,h]=await Promise.all([api<Config>(rota),api<Candidato[]>(rota+'/candidatos'),api<Disparo[]>(rota+'/historico')]);setConfig(c);setCandidatos(a);setHistorico(h);setError('');}
    catch(e){setError((e as Error).message);}
  },[]);
  useEffect(()=>{void carregar();},[carregar]);
  const aluno=candidatos.find(a=>a.id===selecionado);
  const editar=(dados:Partial<Config>)=>{setConfig(c=>c?{...c,...dados}:c);setDirty(true);setNotice('');};
  async function salvar(e:FormEvent){
    e.preventDefault();if(!config)return;setBusy(true);setError('');setNotice('');
    try{await api(rota,{method:'PUT',body:JSON.stringify({ativo:config.ativo,horario:config.horario,autorizacoes:config.autorizacoes,consentimentoConfirmado:confirmado})});setDirty(false);setConfirmado(false);await carregar();setNotice('Configurações de aniversário salvas.');}
    catch(e){setError((e as Error).message);}finally{setBusy(false);}
  }
  async function consultar(submeter:boolean){setBusy(true);setError('');try{setModelo(await api<Modelo>(rota+'/modelo',submeter?{method:'POST',body:'{}'}:undefined));}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
  return <section className="card portal-panel cobranca-config">
    <h2>Parabéns pelo WhatsApp</h2>
    <p className="helper">Usa a mensagem de aniversário salva acima. Um envio por aluno no dia do aniversário.</p>
    <FormError message={error}/>{notice&&<p className="portal-notice" role="status">{notice}</p>}
    {!config?<Button variant="secondary" onClick={()=>void carregar()}>Tentar novamente</Button>:<>
      <p className="helper" role="status">{config.servidorHabilitado?'Envio liberado no servidor. Depende do modelo aprovado e dos contatos autorizados.':'Envios pausados no servidor. Você pode preparar a mensagem, o horário e os contatos.'}</p>
      <form onSubmit={salvar}>
        <fieldset className="configuracoes-preferencias" disabled={busy}>
          <label className="checkbox-label"><input type="checkbox" checked={config.ativo} onChange={e=>editar({ativo:e.target.checked})}/>Agendar parabéns</label>
          <Field label="Horário de Brasília"><input type="time" required value={config.horario} onChange={e=>editar({horario:e.target.value})}/></Field>
        </fieldset>
        <div className="form-actions"><Button type="submit" disabled={busy}>{busy?'Salvando…':'Salvar parabéns'}</Button></div>
      </form>
      <h3>Contatos autorizados</h3>
      <p className="helper">Adicione quem aceitou receber parabéns. Para menores, use o contato do responsável.</p>
      <fieldset className="configuracoes-preferencias" disabled={busy}>
        <SelecionarAluno candidatos={candidatos} value={selecionado} onChange={id=>{setSelecionado(id);const a=candidatos.find(c=>c.id===id);setTelefone(a?.telefones[0]??'');setConsentimento(false);}}/>
        {aluno&&(aluno.telefones.length?<>
          <Field label="WhatsApp do aluno ou responsável"><select value={telefone} onChange={e=>{setTelefone(e.target.value);setConsentimento(false);}}>{aluno.telefones.map(n=><option key={n} value={n}>+{n}</option>)}</select></Field>
          <label className="checkbox-label"><input type="checkbox" checked={consentimento} onChange={e=>setConsentimento(e.target.checked)}/>Este contato autorizou receber parabéns pelo WhatsApp.</label>
          <Button variant="secondary" disabled={!consentimento||!telefone} onClick={()=>{editar({autorizacoes:{...config.autorizacoes,[aluno.id]:telefone}});setConfirmado(true);setSelecionado('');setConsentimento(false);}}>Adicionar contato</Button>
        </>:<p className="helper">Cadastre um telefone válido do aluno ou responsável.</p>)}
      </fieldset>
      {Object.entries(config.autorizacoes).map(([id,n])=><div className="form-actions" key={id}><span>{candidatos.find(a=>a.id===id)?.nome??'Cadastro indisponível'} · +{n}{!candidatos.find(a=>a.id===id)?.telefones.includes(n)?' · Revise o telefone':''}</span><Button variant="secondary" disabled={busy} onClick={()=>{const proximos={...config.autorizacoes};delete proximos[id];editar({autorizacoes:proximos});}}>Remover contato</Button></div>)}
      {!Object.keys(config.autorizacoes).length&&<p className="helper">Nenhum contato autorizado.</p>}
      <p className="helper">Salve após adicionar ou remover contatos. Remova quem pedir para não receber mais.</p>
      <h3>Aprovação da mensagem</h3>
      <p className="helper">Parabéns usa a categoria Marketing e pode gerar cobrança da Meta por mensagem entregue. Enviar para análise não dispara mensagens.</p>
      {textoPendente&&<p className="helper">Salve a mensagem de aniversário antes da análise.</p>}
      <div className="form-actions"><Button variant="secondary" disabled={busy||textoPendente} onClick={()=>void consultar(true)}>Enviar parabéns para análise</Button><Button variant="secondary" disabled={busy||textoPendente} onClick={()=>void consultar(false)}>Consultar aprovação dos parabéns</Button></div>
      {modelo&&<p className="helper" role="status">{modelo.aprovado?'Aprovado':modelo.situacao==='RASCUNHO'?'Ainda não enviado':modelo.situacao} {modelo.categoria?`· ${modelo.categoria}`:''}</p>}
      {dirty&&<p className="helper">Há alterações de agendamento ou contatos para salvar.</p>}
      <h3>Últimas tentativas</h3>
      <p className="helper">Aceito significa recebido pela Meta. A entrega é confirmada nos retornos do WhatsApp.</p>
      {historico.length?historico.map(d=><p className="helper" key={d.id}>{d.data} · {candidatos.find(a=>a.id===d.referenciaAluno)?.nome??'Cadastro indisponível'} · {d.situacao}{d.motivo?` · ${d.motivo}`:''}</p>):<p className="helper">Nenhuma tentativa registrada.</p>}
    </>}
  </section>;
}
