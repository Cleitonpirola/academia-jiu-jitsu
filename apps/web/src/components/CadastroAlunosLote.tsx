import {useState,type FormEvent} from 'react';
import {Button, Field, FormError, Modal} from '../components';
import {dateLabel,today} from '../lib';
import {lerAlunosDaPlanilha} from '../cadastro-em-lote';
import {iniciarPrimeiraMensalidade, lerPrimeiraMensalidade, PrimeiraMensalidade} from './PrimeiraMensalidade';
import {useAcademia} from '../store';

export function CadastroAlunosLote({onClose}: {onClose:()=>void}) {
  const {mutate} = useAcademia();
  const [texto,setTexto] = useState(''), [matricula,setMatricula] = useState(today);
  const [revisados,setRevisados] = useState<ReturnType<typeof lerAlunosDaPlanilha> | null>(null);
  const [mensalidade,setMensalidade] = useState(iniciarPrimeiraMensalidade);
  const [erro,setErro] = useState(''), [busy,setBusy] = useState(false);
  const pagantes = revisados?.filter(aluno=>!aluno.bolsista).length ?? 0;

  function revisar() {
    setErro('');
    try {setRevisados(lerAlunosDaPlanilha(texto,matricula));}
    catch (error) {setErro((error as Error).message);}
  }
  async function salvar(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!revisados) {
      revisar();
      return;
    }
    setBusy(true); setErro('');
    try {
      const primeiraMensalidade=pagantes?lerPrimeiraMensalidade(mensalidade):undefined;
      await mutate('/alunos/lote','POST',{alunos:revisados,primeiraMensalidade},revisados.length===1?'Aluno cadastrado.':`${revisados.length} alunos cadastrados.`);
      onClose();
    } catch (error) {setErro((error as Error).message);}
    finally {setBusy(false);}
  }
  return <Modal title="Cadastrar alunos em lote" wide onClose={()=>{if (!busy) onClose();}}>
    <form onSubmit={salvar}>
      <FormError message={erro}/>
      <Field label="Cole as linhas da planilha" full><textarea required rows={6} maxLength={95_000} value={texto} disabled={busy}
        placeholder={'Nome\tE-mail\tTelefone\tNascimento\tBolsista\nAna Silva\tana@exemplo.com\t11900000000\t05/03/2001\tNão'}
        onChange={e=>{setTexto(e.target.value);setRevisados(null);setErro('');}}/></Field>
      <p className="helper">Até 100 alunos. Use as colunas nome, e-mail, telefone, nascimento e bolsista (opcional). Pode colar direto da planilha ou separar por ponto e vírgula. Cadastros com responsável são feitos individualmente.</p>
      <Field label="Data de matrícula do lote"><input type="date" max={today()} required value={matricula} disabled={busy} onChange={e=>{setMatricula(e.target.value);setRevisados(null);}}/></Field>
      {revisados && <>
        <div className="table-wrap tabela-importacao"><table>
          <thead><tr><th>Nome</th><th>E-mail</th><th>Telefone</th><th>Nascimento</th><th>Bolsista</th></tr></thead>
          <tbody>{revisados.map((aluno,i)=><tr key={i}><td>{aluno.nome}</td><td>{aluno.email}</td><td>{aluno.telefone}</td><td>{dateLabel(aluno.dataNascimento)}</td><td>{aluno.bolsista?'Sim':'Não'}</td></tr>)}</tbody>
        </table></div>
        {pagantes>0&&<PrimeiraMensalidade valor={mensalidade} onChange={setMensalidade}/>}
        {pagantes>0&&mensalidade.ativa&&<p className="helper">Serão geradas {pagantes} {pagantes===1?'mensalidade':'mensalidades'} com o valor e vencimento informados.</p>}
      </>}
      <div className="form-actions">
        <Button variant="secondary" disabled={busy} onClick={onClose}>Cancelar</Button>
        <Button type="submit" disabled={busy}>{busy?'Cadastrando…':revisados?`Cadastrar ${revisados.length} ${revisados.length===1?'aluno':'alunos'}`:'Revisar alunos'}</Button>
      </div>
    </form>
  </Modal>;
}
