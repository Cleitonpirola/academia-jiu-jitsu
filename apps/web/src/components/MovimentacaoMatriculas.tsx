import { useEffect, useState } from 'react';
import type { ResumoMatriculas } from '@tatame/shared';
import { Button, Field } from '../components';
import { api, monthLabel, today } from '../lib';
import { useAcademia } from '../store';

export function NumerosMatriculas({ resumo }: { resumo: ResumoMatriculas }) {
  const max = Math.max(1, ...resumo.meses.flatMap(mes => [mes.entradas, mes.trancamentos]));
  return <>
    <div className="matriculas-totais">
      <div><span>Novos alunos no ano</span><strong>{resumo.totais.entradas}</strong></div>
      <div><span>Alunos que trancaram</span><strong>{resumo.totais.trancamentos}</strong></div>
      <div><span>Alunos que retornaram</span><strong>{resumo.totais.reativacoes}</strong></div>
    </div>
    <p className="helper">Entradas pela data de matrícula. Trancamentos pela mudança para Inativo. Retornos não contam como novas matrículas.</p>
    <div className="chart-legend"><span><i className="dot teal"/>Novos alunos</span><span><i className="dot coral"/>Trancamentos</span></div>
    <div className="matriculas-scroll" tabIndex={0} role="region" aria-label="Gráfico mensal de matrículas; deslize para ver os 12 meses">
      <div className="matriculas-chart" role="img" aria-label={resumo.meses.map(mes => `${monthLabel(mes.mes)}: ${mes.entradas} novos alunos, ${mes.trancamentos} trancamentos`).join('; ')}>
        {resumo.meses.map(mes => <div className="matriculas-mes" key={mes.mes}>
          <div className="matriculas-barras" aria-hidden="true">
            <div className="matriculas-barra entradas" style={{ height: `${mes.entradas / max * 100}%` }}><span>{mes.entradas}</span></div>
            <div className="matriculas-barra trancamentos" style={{ height: `${mes.trancamentos / max * 100}%` }}><span>{mes.trancamentos}</span></div>
          </div>
          <span>{monthLabel(mes.mes, true).replace('.', '')}</span>
        </div>)}
      </div>
    </div>
    <details className="matriculas-detalhes"><summary>Ver números por mês</summary>
      <div className="table-wrap"><table><caption>Movimentação de matrículas em {resumo.ano}</caption><thead><tr><th>Mês</th><th>Novos alunos</th><th>Trancamentos</th><th>Retornos</th></tr></thead><tbody>
        {resumo.meses.map(mes => <tr key={mes.mes}><td>{monthLabel(mes.mes)}</td><td>{mes.entradas}</td><td>{mes.trancamentos}</td><td>{mes.reativacoes}</td></tr>)}
      </tbody></table></div>
    </details>
    <p className="helper">Cada aluno conta uma vez em cada mês e uma vez no total anual de trancamentos ou retornos. Se trancar em meses diferentes, o total anual pode ser menor que a soma dos meses.</p>
    <div className="matriculas-atual"><strong>{resumo.trancadasAtualmente} matrículas trancadas atualmente</strong><span>Posição atual, independente do ano selecionado.</span></div>
    {resumo.trancadasSemData > 0 && <p className="matriculas-aviso" role="note">{resumo.trancadasSemData} matrícula(s) trancada(s) sem data registrada. Os cadastros que já estavam inativos não entram nos meses de trancamento, pois não sabemos quando a mudança ocorreu.</p>}
  </>;
}

export function MovimentacaoMatriculas() {
  const { month, revision } = useAcademia();
  const anoAtual = Number(today().slice(0, 4));
  const [ano, setAno] = useState(() => Number(month.slice(0, 4)));
  const [resumo, setResumo] = useState<ResumoMatriculas | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [tentativa, setTentativa] = useState(0);
  const ultimoAno = Math.max(anoAtual, ano);
  const anos = Array.from({ length: ultimoAno - 1899 }, (_, index) => ultimoAno - index);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    api<ResumoMatriculas>(`/matriculas/relatorio?ano=${ano}`, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]) })
      .then(dados => { if (!controller.signal.aborted) setResumo(dados); })
      .catch((erro: unknown) => { if (!controller.signal.aborted) setError(erro instanceof Error ? erro.message : 'Não foi possível carregar as matrículas.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [ano, revision, tentativa]);
  const dados = resumo?.ano === ano ? resumo : null;
  return <section className="card matriculas-card" aria-label="Movimentação de matrículas">
    <div className="card-heading"><div><h2>Matrículas ao longo do ano</h2><p>Entradas, trancamentos e retornos à academia.</p></div>
      <Field label="Ano das matrículas"><select value={ano} onChange={event => setAno(Number(event.target.value))}>{anos.map(valor => <option key={valor} value={valor}>{valor}</option>)}</select></Field>
    </div>
    {loading && <p className="helper" role="status">{dados ? 'Atualizando matrículas…' : 'Carregando matrículas…'}</p>}
    {error && <div className="matriculas-erro" role="alert"><p>{error}</p><Button variant="secondary" onClick={() => setTentativa(valor => valor + 1)}>Tentar novamente</Button>{dados && <p>Os números abaixo são da última consulta. Não foi possível atualizá-los.</p>}</div>}
    {dados && <NumerosMatriculas resumo={dados}/>}
  </section>;
}
