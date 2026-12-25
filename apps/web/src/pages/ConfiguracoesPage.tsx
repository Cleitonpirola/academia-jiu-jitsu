import {LimitesAlunosConfiguracao} from '../components/LimitesAlunosConfiguracao';
import {ConfiguracaoCobranca} from '../components/ConfiguracaoCobranca';
import {useEffect,useState,type FormEvent} from 'react';
import {Button,Field,FormError} from '../components';
import {FotoPerfilEditor} from '../components/FotoPerfil';
import {RefreshButton} from '../components/RefreshButton';
import {mensagemAniversario, mensagemAniversarioPadrao} from '../aniversarios';
import {api} from '../lib';
import {usePreferenciasAcademia} from '../preferencias-academia';

export function ConfiguracoesPage() {
  const {preferencias,error:loadError,reload}=usePreferenciasAcademia();
  const [ativo,setAtivo]=useState(false),[mensagem,setMensagem]=useState('');
  const [dirty,setDirty]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
  useEffect(()=>{
    if (!preferencias || dirty) return;
    setAtivo(preferencias.exibirControlePlanos);
    setMensagem(preferencias.mensagemAniversario ?? '');
  },[preferencias,dirty]);
  const editar=()=>{setDirty(true);setNotice('');};
  async function save(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      await api('/configuracoes/academia',{method:'PUT',body:JSON.stringify({exibirControlePlanos:ativo,mensagemAniversario:mensagem.trim()||null})});
      await reload(); setDirty(false); setNotice('Configurações salvas.');
    } catch(e) {setError((e as Error).message);}
    finally {setBusy(false);}
  }
  return <>
    <div className="page-heading"><h1>Configurações<span className="heading-dot">.</span></h1></div>
    <section className="card portal-panel">
      <FormError message={loadError||error}/>{notice&&<p className="portal-notice" role="status">{notice}</p>}
      <form onSubmit={save}>
        <fieldset className="configuracoes-preferencias" disabled={busy||!preferencias}>
          <h2>Controle de aulas por aluno</h2>
          <label className="checkbox-label"><input type="checkbox" aria-describedby="explicacao-controles-planos" checked={ativo} onChange={e=>{setAtivo(e.target.checked);editar();}}/>Mostrar controles de limite de aulas na ficha dos alunos</label>
          <p className="helper" id="explicacao-controles-planos">Marcar e salvar esta opção apenas mostra os controles na ficha dos alunos. Ninguém terá as aulas limitadas automaticamente: é preciso escolher o aluno, definir a quantidade de aulas e salvar o limite.</p>
          <p className="helper">Desmarcar apenas esconde os controles. Os limites já salvos para os alunos continuam valendo.</p>
          {ativo&&!preferencias?.exibirControlePlanos&&<p className="helper">Salve as configurações para liberar a busca de alunos e definir os limites aqui.</p>}
          <Field label="Mensagem de aniversário" full>
            <textarea rows={3} maxLength={400} value={mensagem} placeholder={mensagemAniversarioPadrao} onChange={e=>{setMensagem(e.target.value);editar();}}/>
          </Field>
          <p className="helper">Use {'{nome}'} para incluir o primeiro nome. O campo em branco usa a mensagem padrão.</p>
          <p className="helper"><strong>Prévia</strong> {mensagemAniversario('Ana',mensagem)}</p>
        </fieldset>
        <div className="form-actions"><Button type="submit" disabled={busy||!preferencias}>{busy?'Salvando…':'Salvar configurações'}</Button></div>
      </form>
      {ativo&&preferencias?.exibirControlePlanos&&<LimitesAlunosConfiguracao/>}
      {loadError&&<RefreshButton variant="secondary" onRefresh={reload}>Tentar novamente</RefreshButton>}
    </section>
    <ConfiguracaoCobranca/>
    <FotoPerfilEditor/>
  </>;
}
