import {LimitesAlunosConfiguracao} from '../components/LimitesAlunosConfiguracao';
import {ConfiguracaoCobranca} from '../components/ConfiguracaoCobranca';
import {ConfiguracaoAniversarios} from '../components/ConfiguracaoAniversarios';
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
          <label className="checkbox-label"><input type="checkbox" aria-describedby="explicacao-controles-planos" checked={ativo} onChange={e=>{setAtivo(e.target.checked);editar();}}/>Mostrar limites de aulas na ficha do aluno</label>
          <p className="helper" id="explicacao-controles-planos">Marcar só exibe os controles. Para limitar as aulas, escolha o aluno e salve a quantidade.</p>
          <p className="helper">Ocultar os controles não remove os limites já salvos.</p>
          {ativo&&!preferencias?.exibirControlePlanos&&<p className="helper">Salve para buscar alunos e definir os limites.</p>}
          <Field label="Mensagem de aniversário" full>
            <textarea rows={3} maxLength={400} value={mensagem} placeholder={mensagemAniversarioPadrao} onChange={e=>{setMensagem(e.target.value);editar();}}/>
          </Field>
          <p className="helper">Use {'{nome}'} para incluir o primeiro nome. Em branco, usa o texto padrão.</p>
          <p className="helper"><strong>Prévia</strong> {mensagemAniversario('Ana',mensagem)}</p>
        </fieldset>
        <div className="form-actions"><Button type="submit" disabled={busy||!preferencias}>{busy?'Salvando…':'Salvar configurações'}</Button></div>
      </form>
      {ativo&&preferencias?.exibirControlePlanos&&<LimitesAlunosConfiguracao/>}
      {loadError&&<RefreshButton variant="secondary" onRefresh={reload}>Tentar novamente</RefreshButton>}
    </section>
    <ConfiguracaoAniversarios textoPendente={dirty}/>
    <ConfiguracaoCobranca/>
    <FotoPerfilEditor/>
  </>;
}
