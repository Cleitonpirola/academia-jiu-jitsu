import {useCallback,useEffect,useState,type FormEvent} from 'react';
import {Button,Field,FormError} from '../components';
import {api} from '../lib';

type Cobranca = {diasPreVencimento:number;mensagemPreVencimento:string;diasBloqueio:number;horarios:string[];mensagemBloqueio:string;mensagemVencimento:string;mensagemPendencia:string};
type Modelo={nome:string;situacao:string;categoria:string|null;aprovado:boolean};
type Modelos={preVencimento:Modelo;vencimento:Modelo;pendencia:Modelo};
export function ConfiguracaoCobranca() {
  const [config,setConfig]=useState<Cobranca|null>(null),[busy,setBusy]=useState(false);
  const [dirty,setDirty]=useState(false),[modelos,setModelos]=useState<Modelos|null>(null);
  const [error,setError]=useState(''),[notice,setNotice]=useState('');
  const carregar=useCallback(async()=>{
    try {setConfig(await api<Cobranca>('/configuracoes/cobranca'));setError('');}
    catch(e){setError((e as Error).message);}
  },[]);
  useEffect(()=>{void carregar();},[carregar]);
  const editar=(dados:Partial<Cobranca>)=>{setConfig(atual=>atual?{...atual,...dados}:atual);setNotice('');setDirty(true);setModelos(null);};
  async function salvar(e:FormEvent) {
    e.preventDefault();if(!config)return;setBusy(true);setError('');setNotice('');
    try {
      setConfig(await api<Cobranca>('/configuracoes/cobranca',{method:'PUT',body:JSON.stringify(config)}));
      setDirty(false);setNotice('Configurações salvas. O envio depende da ativação do WhatsApp.');
    } catch(e){setError((e as Error).message);}finally{setBusy(false);}
  }
  async function modelosMeta(submeter:boolean) {
    setBusy(true);setError('');
    try {setModelos(await api<Modelos>('/configuracoes/cobranca/modelos',submeter?{method:'POST',body:'{}'}:undefined));}
    catch(e){setError((e as Error).message);}finally{setBusy(false);}
  }
  return <section className="card portal-panel cobranca-config">
    <h2>Mensalidades e check-in</h2>
    <p className="helper">Defina os lembretes e o prazo para bloquear o check-in.</p>
    <FormError message={error}/>{notice&&<p className="portal-notice" role="status">{notice}</p>}
    <form onSubmit={salvar}>
      <fieldset className="configuracoes-preferencias" disabled={busy||!config}>
        <Field label="Dias de atraso para bloquear o check-in">
          <input type="number" min={1} max={365} step={1} required value={config?.diasBloqueio??1} onChange={e=>editar({diasBloqueio:e.target.valueAsNumber})}/>
        </Field>
        <p className="helper">Ex.: vencimento dia 10 e prazo de 3 dias → bloqueio dia 13.</p>
        <Field label="Mensagem de bloqueio no aplicativo" full><textarea rows={3} required minLength={5} maxLength={500} value={config?.mensagemBloqueio??''} onChange={e=>editar({mensagemBloqueio:e.target.value})}/></Field>
        <h3>Lembretes no WhatsApp</h3>
        <p className="helper">{config?.horarios.length??0} lembrete(s) por dia no vencimento e após o atraso. O pré-vencimento usa esses mesmos horários. Horário de Brasília.</p>
        <Field label="Quantos dias antes do vencimento avisar"><input type="number" min={0} max={365} step={1} required value={config?.diasPreVencimento??0} onChange={e=>editar({diasPreVencimento:e.target.valueAsNumber})}/></Field>
        <p className="helper">Zero desativa o aviso antecipado. Ex.: 3 avisa três dias antes, nos horários abaixo. Não envia se a mensalidade já estiver paga.</p>
        <Field label="Mensagem antes do vencimento" full><textarea rows={4} required minLength={10} maxLength={1024} value={config?.mensagemPreVencimento??''} onChange={e=>editar({mensagemPreVencimento:e.target.value})}/></Field>
        <Field label="Mensagem no dia do vencimento" full><textarea rows={4} required minLength={10} maxLength={1024} value={config?.mensagemVencimento??''} onChange={e=>editar({mensagemVencimento:e.target.value})}/></Field>
        <Field label="Mensagem após o vencimento" full><textarea rows={4} required minLength={10} maxLength={1024} value={config?.mensagemPendencia??''} onChange={e=>editar({mensagemPendencia:e.target.value})}/></Field>
        <p className="helper">Use {'{nome}'} para o primeiro nome, {'{data}'} para o vencimento e {'{link}'} para o Tatame. Cada marcador pode aparecer uma vez; o link é obrigatório. Alterar o texto exige nova aprovação da Meta.</p>
        <div className="cobranca-horarios">{config?.horarios.map((hora,i)=><div className="cobranca-horario" key={i}>
          <Field label={`Horário ${i+1}`}><input type="time" required value={hora} onChange={e=>editar({horarios:config.horarios.map((h,j)=>j===i?e.target.value:h)})}/></Field>
          <Button type="button" variant="secondary" aria-label={`Remover horário ${i+1}`} onClick={()=>editar({horarios:config.horarios.filter((_,j)=>j!==i)})}>Remover</Button>
        </div>)}</div>
        <Button type="button" variant="secondary" disabled={!config||config.horarios.length>=24} onClick={()=>{
          if(!config)return;
          const livre=Array.from({length:24},(_,h)=>`${String(h).padStart(2,'0')}:00`).find(h=>!config.horarios.includes(h));
          editar({horarios:[...config.horarios,livre??'09:30']});
        }}>Adicionar horário</Button>
        <p className="helper">Até 24 horários por dia. Remova todos para pausar. O envio depende da ativação do WhatsApp.</p>
      </fieldset>
      <div className="form-actions"><Button type="submit" disabled={busy||!config}>{busy?'Salvando…':'Salvar regras de cobrança'}</Button></div>
    </form>
    {config&&<div className="cobranca-modelos">
      <h3>Aprovação das mensagens</h3>
      <p className="helper">Salve os textos e envie para análise da Meta. Os lembretes exigem aprovação como Utilidade. Analisar não envia mensagens aos alunos.</p>
      <div className="form-actions"><Button variant="secondary" disabled={busy||dirty} onClick={()=>void modelosMeta(true)}>Enviar para análise</Button><Button variant="secondary" disabled={busy||dirty} onClick={()=>void modelosMeta(false)}>Consultar aprovação</Button></div>
      {dirty&&<p className="helper">Salve as alterações antes da análise.</p>}
      {modelos&&<div role="status">{(['preVencimento','vencimento','pendencia'] as const).map(chave=><p key={chave}><strong>{chave==='preVencimento'?'Pré-vencimento':chave==='vencimento'?'Vencimento':'Pendência'}:</strong> {modelos[chave].aprovado?'Aprovado para uso':modelos[chave].situacao==='RASCUNHO'?'Ainda não enviado':`${modelos[chave].situacao} · ${modelos[chave].categoria??'sem categoria'}`}</p>)}</div>}
    </div>}
    {!config&&error&&<Button variant="secondary" onClick={()=>void carregar()}>Tentar novamente</Button>}
  </section>;
}
