import {useState} from 'react';
import {FormError} from '../components';
import {useAcademia} from '../store';
import {SelecionarAluno} from './SelecionarAluno';
import {PlanoAlunoEditor} from './PlanoAluno';
import {SaldoMensalAlunoEditor} from './SaldoMensalAluno';
import {RefreshButton} from './RefreshButton';

export function LimitesAlunosConfiguracao(){
  const {alunos,resourceStatus,reload}=useAcademia();
  const [alunoId,setAlunoId]=useState('');
  const estado=resourceStatus.alunos;
  const aluno=!estado.error&&estado.loaded?alunos.find(a=>a.id===alunoId):undefined;
  const candidatos=[...alunos].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR')).map(a=>({id:a.id,nome:a.nome,descricao:`${a.email} · ${a.situacao==='ativo'?'Ativo':'Inativo'}`}));
  return <section className="settings-student-limits" aria-label="Configurar limite de aulas por aluno">
    <h3>Definir limite para um aluno</h3>
    <p className="helper">Busque o aluno, defina as aulas por semana ou mês e salve.</p>
    <FormError message={estado.error?`Não foi possível carregar os alunos: ${estado.error}`:''}/>
    <SelecionarAluno candidatos={candidatos} value={alunoId} onChange={setAlunoId} disabled={estado.loading||!estado.loaded||Boolean(estado.error)}/>
    {estado.loading&&<p className="helper">Carregando alunos…</p>}
    {estado.error&&<RefreshButton variant="secondary" onRefresh={reload}>Tentar novamente</RefreshButton>}
    {!estado.loading&&estado.loaded&&!estado.error&&!alunos.length&&<p className="helper">Cadastre um aluno para definir limites.</p>}
    {aluno&&<div key={aluno.id} className="settings-student-limits-editor">
      <h3>Limites de {aluno.nome}</h3>
      <p className="helper">Se definir limites semanal e mensal, os dois serão respeitados.</p>
      <PlanoAlunoEditor aluno={aluno}/>
      <SaldoMensalAlunoEditor aluno={aluno}/>
    </div>}
  </section>;
}
