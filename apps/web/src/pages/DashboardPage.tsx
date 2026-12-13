import { Users, UserCheck, Wallet, Clock3, Plus, ArrowRight, ChevronRight, CalendarDays, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAcademia } from '../store';
import { Badge, Button, Stat, Person, Empty, MonthPicker } from '../components';
import { money, dateLabel, monthLabel } from '../lib';
import { MovimentacaoMatriculas } from '../components/MovimentacaoMatriculas';
import { Aniversariantes } from '../components/Aniversariantes';
export function DashboardPage({onNewStudent,onPayments,onStudents,onMonthChange}:{onNewStudent:()=>void;onPayments:()=>void;onStudents:()=>void;onMonthChange:(month:string)=>void}) {
  const {dashboard:d,mensalidades,alunos,month}=useAcademia();if(!d)return null;
  const overdue=mensalidades.filter(m=>m.status==='atrasado').sort((a,b)=>a.dataVencimento.localeCompare(b.dataVencimento));
  const max=Math.max(1,...d.receita.map(v=>Math.max(v.recebidoCentavos,v.previstoCentavos)));
  const total=d.pagas+d.pendentes+d.atrasadas;const paidPercent=total?d.pagas/total*100:0;const pendingPercent=total?d.pendentes/total*100:0;
  const bolsistasAtivos = d.bolsistasAtivos ?? 0;
  const comMensalidade = d.ativos - bolsistasAtivos;
  const newest=[...alunos].sort((a,b)=>b.dataMatricula.localeCompare(a.dataMatricula)).slice(0,4);
  return <><div className="page-heading"><div><h1>Visão geral<span className="heading-dot">.</span></h1></div><div className="page-heading-actions"><MonthPicker value={month} onChange={onMonthChange}/><Button onClick={onNewStudent}><Plus size={18}/>Cadastrar aluno</Button></div></div>
  <div className="stats-grid"><Stat label="Alunos cadastrados" value={d.totalAlunos} note={`${d.novos} novos em ${monthLabel(month,true)}`} icon={Users} tone="blue"/><Stat label="Alunos ativos" value={d.ativos} note={`${d.inativos} matrículas trancadas`} icon={UserCheck}/><Stat label="Recebido no mês" value={money(d.recebidoCentavos)} note="Pela data de pagamento" icon={Wallet}/><Stat label="A receber no mês" value={money(d.pendenteCentavos)} note="Vencimentos sem pagamento" icon={Clock3} tone="orange"/></div>
  <Aniversariantes/>
  <MovimentacaoMatriculas/>
  <div className="dashboard-middle"><section className="card revenue-card"><div className="card-heading"><div><h2>Receita da academia</h2></div><span className="subtle-tag"><CalendarDays size={14}/>6 meses</span></div><div className="chart-legend"><span><i className="dot teal"/>Recebido</span><span><i className="dot gray"/>Previsto por vencimento</span></div><div className="bar-chart" role="img" aria-label={d.receita.map(v=>`${monthLabel(v.mes)}: recebido ${money(v.recebidoCentavos)}, previsto ${money(v.previstoCentavos)}`).join('; ')}><div className="chart-grid"><span>{money(max)}</span><span>{money(Math.round(max/2))}</span><span>R$ 0</span></div><div className="chart-bars">{d.receita.map(row=><div className="chart-column" key={row.mes}><div className="bar-pair" title={`Recebido ${money(row.recebidoCentavos)} · Previsto ${money(row.previstoCentavos)}`}><div className="bar forecast" style={{height:row.previstoCentavos/max*100+'%'}}/><div className="bar received" style={{height:row.recebidoCentavos/max*100+'%'}}/></div><span>{monthLabel(row.mes,true).replace('.','')}</span></div>)}</div></div><div className="card-note"><CheckCircle2 size={15}/>Receita calculada a partir dos pagamentos registrados.</div></section>
  <section className="card payment-overview">
    <div className="card-heading"><div><h2>Mensalidades</h2><p>Competência de {monthLabel(month)}</p></div></div>
    <div className="donut" style={{background:total?`conic-gradient(#217d69 0% ${paidPercent}%, #e9b666 ${paidPercent}% ${paidPercent+pendingPercent}%, #dc7163 ${paidPercent+pendingPercent}% 100%)`:'#e9edf0'}}><div><strong>{total}</strong><span>cobranças</span></div></div>
    <div className="payment-legend">{[['teal','Pagas',d.pagas],['amber','Pendentes',d.pendentes],['coral','Atrasadas',d.atrasadas]].map(([color,label,value])=><div key={String(label)}><span><i className={`dot ${color}`}/>{label}</span><strong>{value}</strong></div>)}</div>
    <div className="grafico-bolsistas">
      <strong>Alunos ativos</strong>
      {d.ativos > 0 && <div className="grafico-bolsistas-barra" aria-hidden="true">
        <span className="grafico-bolsistas-com-mensalidade" style={{flexGrow: comMensalidade}}/>
        <span className="grafico-bolsistas-bolsa" style={{flexGrow: bolsistasAtivos}}/>
      </div>}
      <div className="grafico-bolsistas-legenda">
        <span><i className="grafico-bolsistas-com-mensalidade" aria-hidden="true"/>{comMensalidade} com mensalidade</span>
        <span><i className="grafico-bolsistas-bolsa" aria-hidden="true"/>{bolsistasAtivos} {bolsistasAtivos === 1 ? 'bolsista' : 'bolsistas'}</span>
      </div>
    </div>
    <button className="text-link" onClick={onPayments}>Gerenciar mensalidades <ArrowRight size={16}/></button>
  </section></div>
  <div className="dashboard-bottom"><section className="card"><div className="card-heading"><div><h2><AlertCircle className="inline-icon" size={18}/>Atenção aos vencimentos</h2><p>Cobranças em atraso de todos os meses</p></div><button className="text-link" onClick={onPayments}>Ver todas <ArrowRight size={15}/></button></div>{overdue.length?<div className="table-wrap"><table><thead><tr><th>Aluno</th><th>Vencimento</th><th>Valor</th><th>Situação</th></tr></thead><tbody>{overdue.slice(0,4).map(m=><tr key={m.id}><td><Person name={m.alunoNome}/></td><td>{dateLabel(m.dataVencimento)}</td><td className="money-cell">{money(m.valorCentavos)}</td><td><Badge value={m.status}/></td></tr>)}</tbody></table></div>:<Empty title="Tudo em dia por aqui" description="Não há mensalidades em atraso."/>}</section><section className="card latest-students"><div className="card-heading"><div><h2>Últimas matrículas</h2></div></div>{newest.length?newest.map(a=><button className="latest-row" key={a.id} onClick={onStudents}><Person name={a.nome} secondary={dateLabel(a.dataMatricula)}/><ChevronRight size={17}/></button>):<Empty title="Vamos começar?" description="Cadastre o primeiro aluno."/>}<button className="text-link" onClick={onStudents}>Conhecer os alunos <ArrowRight size={16}/></button></section></div></>;
}
