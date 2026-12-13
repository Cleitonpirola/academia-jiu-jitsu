import { useId } from 'react';
import type { RespostaPortalAluno } from '@tatame/shared';
import { Badge, Empty } from '../components';
import { dateLabel, money } from '../lib';
import { BloqueioFinanceiro } from './BloqueioFinanceiro';
import { AulasAdicionaisAluno } from './DebitosAluno';

type Secao = 'mensalidades' | 'adicionais';

export function FinanceiroAluno({ resposta, apiBase, secao, onSecao, loading, onRefresh }: {
  resposta: RespostaPortalAluno | null;
  apiBase: string;
  secao: Secao;
  onSecao: (secao: Secao) => void;
  loading: boolean;
  onRefresh: () => void;
}) {
  const titulo = useId();
  const conteudo = useId();
  return <section aria-labelledby={titulo}>
    <div className="portal-section-heading"><h2 id={titulo}>Financeiro</h2></div>
    <div className="tabs mb-4" aria-label="Tipos de cobrança" role="group">
      <button type="button" aria-pressed={secao === 'mensalidades'} className={secao === 'mensalidades' ? 'active' : ''} aria-controls={conteudo} onClick={() => onSecao('mensalidades')}>Mensalidades</button>
      <button type="button" aria-pressed={secao === 'adicionais'} className={secao === 'adicionais' ? 'active' : ''} aria-controls={conteudo} onClick={() => onSecao('adicionais')}>Aulas adicionais</button>
    </div>
    <div id={conteudo}>
      {secao === 'adicionais' ? <AulasAdicionaisAluno apiBase={apiBase}/> :
        resposta?.bloqueado ? <BloqueioFinanceiro bloqueio={resposta} loading={loading} onRefresh={onRefresh}/> :
        resposta ? <div className="card portal-panel">
          {resposta.aluno.bolsista && <p className="helper">Você tem bolsa ativa e está isento da mensalidade.</p>}
          {resposta.mensalidades.length ? <div className="portal-history">
            {resposta.mensalidades.map(item => <div key={item.id}>
              <div><strong>{money(item.valorCentavos)} · {item.competencia.split('-').reverse().join('/')}</strong>
                <small>Vencimento: {dateLabel(item.dataVencimento)}{item.dataPagamento ? ` · Pago em ${dateLabel(item.dataPagamento)}` : ''}</small></div>
              <Badge value={item.status}/>
            </div>)}
          </div> : !resposta.aluno.bolsista && <Empty title="Nenhuma mensalidade registrada" description=""/>}
        </div> : <p role="status">{loading ? 'Consultando mensalidades…' : 'Não foi possível consultar as mensalidades.'}</p>}
    </div>
  </section>;
}
