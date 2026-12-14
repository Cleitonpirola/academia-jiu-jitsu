import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import type { ResumoGraduando } from '@tatame/shared';
import { Belt, Button, Empty, FormError, Modal, Pagination } from '../components';
import { AvatarFoto } from '../components/FotoPerfil';
import { GraduacaoAluno } from '../components/GraduacaoAluno';
import { nomeGrau } from '../graduacoes';
import { api, fold } from '../lib';
import { useAcademia } from '../store';

const porPagina = 12;

export function GraduandosPage() {
  const { revision } = useAcademia();
  const [alunos, setAlunos] = useState<ResumoGraduando[] | null>(null);
  const [erro, setErro] = useState('');
  const [tentativa, setTentativa] = useState(0);
  const [todos, setTodos] = useState(false);
  const [busca, setBusca] = useState('');
  const [pagina, setPagina] = useState(1);
  const [editar, setEditar] = useState<Pick<ResumoGraduando, 'alunoId' | 'nome'> | null>(null);

  useEffect(() => {
    let ativo = true;
    void api<ResumoGraduando[]>('/graduacoes/graduandos').then(rows => {
      if (!ativo) return;
      setAlunos(rows.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR') || a.alunoId.localeCompare(b.alunoId)));
      setErro('');
    }).catch(e => { if (ativo) setErro((e as Error).message); });
    return () => { ativo = false; };
  }, [revision, tentativa]);

  const termo = fold(busca.trim());
  const visiveis = (alunos ?? []).filter(aluno => (todos || aluno.aptoGrau || aluno.aptoFaixa || aluno.solicitacaoPendente) && fold(aluno.nome).includes(termo));
  const atual = Math.min(pagina, Math.max(1, Math.ceil(visiveis.length / porPagina)));

  return <div className="graduandos">
    <div className="page-heading"><h1>Graduandos</h1></div>
    <div className="graduandos-filtros">
      <div className="graduandos-opcoes" role="group" aria-label="Alunos exibidos">
        <Button variant={todos ? 'secondary' : 'primary'} aria-pressed={!todos} onClick={() => { setTodos(false); setPagina(1); }}>Para graduar</Button>
        <Button variant={todos ? 'primary' : 'secondary'} aria-pressed={todos} onClick={() => { setTodos(true); setPagina(1); }}>Todos os ativos</Button>
      </div>
      <div className="search"><Search size={18} aria-hidden="true"/><input type="search" aria-label="Buscar por nome" placeholder="Buscar por nome" value={busca} onChange={e => { setBusca(e.target.value); setPagina(1); }}/></div>
    </div>
    {erro ? <><FormError message={erro}/><Button variant="secondary" onClick={() => { setErro(''); setTentativa(n => n + 1); }}>Tentar novamente</Button></> : alunos === null ? <p role="status">Carregando alunos…</p> : !visiveis.length ? (
      <Empty title={termo || todos ? 'Nenhum aluno encontrado' : 'Nenhuma graduação pendente'} description=""/>
    ) : <>
      <div className="graduandos-lista">
        {visiveis.slice((atual - 1) * porPagina, atual * porPagina).map(aluno => {
          const apto = aluno.aptoGrau || aluno.aptoFaixa;
          return <article className="card graduandos-cartao" key={aluno.alunoId}>
            <AvatarFoto nome={aluno.nome} src={`/api/equipe/alunos/${aluno.alunoId}/foto`}/>
            <div className="graduandos-aluno">
              <h2>{aluno.nome}</h2>
              <div className="graduandos-meta"><Belt value={aluno.faixa} grauNumero={aluno.grauAtual} mostrarGrau={false}/><span>{aluno.grauAtual === null ? 'Grau não informado' : nomeGrau(aluno.grauAtual)}</span></div>
              <div className="graduandos-meta">
                <span>{aluno.aulasNaFaixa === null ? 'Sem data de início' : `${aluno.aulasNaFaixa} ${aluno.aulasNaFaixa === 1 ? 'aula na faixa' : 'aulas na faixa'}`}</span>
                {apto && <span className="graduandos-apto">{aluno.aptoFaixa ? 'Apto para faixa' : 'Apto para grau'}</span>}
                {aluno.solicitacaoPendente && <span>Revisão solicitada</span>}
              </div>
            </div>
            <Button variant={apto ? 'primary' : 'secondary'} aria-label={`${apto ? 'Graduar' : 'Alterar graduação de'} ${aluno.nome}`} onClick={() => setEditar(aluno)}>
              {apto ? 'Graduar' : 'Alterar graduação'}
            </Button>
          </article>;
        })}
      </div>
      {visiveis.length > porPagina && <Pagination page={atual} total={visiveis.length} size={porPagina} onChange={setPagina}/>}
    </>}
    {editar && <Modal title={editar.nome} onClose={() => setEditar(null)}>
      <GraduacaoAluno alunoId={editar.alunoId} modo="graduandos"/>
    </Modal>}
  </div>;
}
