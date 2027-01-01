import {Cake,Sparkles} from 'lucide-react';
import {Person} from '../components';
import {dateLabel} from '../lib';
import {useAniversariantes} from '../use-aniversariantes';
export function Aniversariantes(){
 const {dados,erro}=useAniversariantes('semana');
 return <section className="card birthday-card" aria-labelledby="birthday-title">
  <div className="card-heading"><div><h2 id="birthday-title"><Cake size={19}/>Aniversariantes da semana</h2><p>{dados?`${dateLabel(dados.inicio)} a ${dateLabel(dados.fim)} · domingo a sábado`:'Carregando aniversariantes…'}</p></div><span className="birthday-icon"><Sparkles size={23}/></span></div>
  {erro?<p className="birthday-empty" role="status">{erro}</p>:dados?.aniversariantes.length?<div className="birthday-list birthday-week-list">{dados.aniversariantes.map(aluno=><article key={aluno.id}><Person name={aluno.nome} alunoId={aluno.id} secondary={`${dateLabel(aluno.dataAniversario)}${aluno.dataAniversario===dados.dia?' · Hoje':''}`}/></article>)}</div>:dados?<p className="birthday-empty">Nenhum aluno ativo faz aniversário nesta semana.</p>:null}
 </section>;
}
