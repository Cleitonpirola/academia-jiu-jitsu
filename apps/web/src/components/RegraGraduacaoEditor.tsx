import { useEffect, useState, type FormEvent } from 'react';
import { intervaloIdades, type FaixaGraduacaoView, type RegraGraduacao } from '@tatame/shared';
import { Button, Field, FormError } from '../components';
import { api } from '../lib';
import { useGraduacoes } from '../graduacoes';

export function RegraGraduacaoEditor({faixa}:{faixa:FaixaGraduacaoView}){
  const catalogo=useGraduacoes(),categoria=catalogo?.categorias.find(c=>c.id===faixa.categoriaId);
  const [rows,setRows]=useState<RegraGraduacao[]>([]),[selecionada,setSelecionada]=useState('geral');
  const [aulas,setAulas]=useState<number|null>(null),[min,setMin]=useState<number|null>(null),[max,setMax]=useState<number|null>(null);
  const [tentativa,setTentativa]=useState(0),[loaded,setLoaded]=useState(false);
  const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[excluir,setExcluir]=useState<RegraGraduacao|null>(null);
  useEffect(()=>{let active=true;setLoading(true);setError('');void api<RegraGraduacao[]>('/graduacoes/regras').then(regras=>{if(active){const fs=regras.filter(r=>r.faixaId===faixa.id);setRows(fs);setAulas(fs.find(r=>r.idadeMinima==null)?.aulasPorGrau??null);setLoaded(true);}}).catch(e=>{if(active)setError((e as Error).message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[faixa.id,tentativa]);
  const escolher=(value:string)=>{
    const regra=value==='geral'?rows.find(r=>r.idadeMinima==null):rows.find(r=>r.id===value);
    setSelecionada(value);setAulas(regra?.aulasPorGrau??null);setMin(regra?.idadeMinima??null);setMax(regra?.idadeMaxima??null);setNotice('');setError('');
  };
  const save=async(e:FormEvent)=>{
    e.preventDefault();setBusy(true);setError('');setNotice('');
    const atual=selecionada==='geral'?rows.find(r=>r.idadeMinima==null):rows.find(r=>r.id===selecionada);
    try{const row=await api<RegraGraduacao>(`/graduacoes/faixas/${faixa.id}/regra`,{method:'PUT',body:JSON.stringify({regraId:atual?.id,aulasPorGrau:aulas,idadeMinima:selecionada==='geral'?null:min,idadeMaxima:selecionada==='geral'?null:max})});setRows(prev=>[...prev.filter(r=>r.id!==row.id),row]);setSelecionada(row.idadeMinima==null?'geral':row.id);await catalogo?.reload();setNotice('Regra salva. O professor continua confirmando cada graduação na ficha do aluno.');}catch(e){setError((e as Error).message);}finally{setBusy(false);}
  };
  const remover=async()=>{
    if(!excluir)return;setBusy(true);setError('');
    try{await api(`/graduacoes/regras/${excluir.id}`,{method:'DELETE'});setRows(prev=>prev.filter(r=>r.id!==excluir.id));setExcluir(null);setSelecionada('geral');setAulas(excluir.idadeMinima==null?null:rows.find(r=>r.idadeMinima==null)?.aulasPorGrau??null);setMin(null);setMax(null);setNotice('Regra excluída. As graduações anteriores continuam no histórico.');}
    catch(e){setError((e as Error).message);}finally{setBusy(false);}
  };
  const inativo=faixa.situacao!=='ativo'||categoria?.situacao==='inativo'||!loaded;
  return <section className="graduacao-regras"><FormError message={error}/>{notice&&<p className="portal-notice" role="status">{notice}</p>}{loading?<p className="helper">Carregando regras…</p>:<>
    {!loaded&&<Button variant="secondary" onClick={()=>setTentativa(v=>v+1)}>Tentar carregar regras</Button>}
    <p className="helper">{categoria?`${categoria.nome}: ${intervaloIdades(categoria.idadeMinima,categoria.idadeMaxima)}. `:''}Uma regra específica por idade tem prioridade sobre a regra geral. A idade é calculada pela data de nascimento, em anos completos, no dia da consulta ou confirmação.</p>
    <form onSubmit={save}><fieldset className="form-grid turma-form-fields" disabled={busy||inativo}>
      <Field label="Regra" full><select value={selecionada} onChange={e=>escolher(e.target.value)}><option value="geral">Regra geral da faixa</option>{rows.filter(r=>r.idadeMinima!=null).sort((a,b)=>a.idadeMinima!-b.idadeMinima!).map(r=><option key={r.id} value={r.id}>{intervaloIdades(r.idadeMinima,r.idadeMaxima)}</option>)}<option value="nova">Adicionar intervalo de idade</option></select></Field>
      {selecionada!=='geral'&&<><Field label="Idade mínima"><input required type="number" min={categoria?.idadeMinima??0} max={max??categoria?.idadeMaxima??150} value={min??''} onChange={e=>setMin(e.target.value===''?null:Number(e.target.value))}/></Field><Field label="Idade máxima (opcional)"><input type="number" min={min??0} max={categoria?.idadeMaxima??150} value={max??''} onChange={e=>setMax(e.target.value===''?null:Number(e.target.value))}/></Field></>}
      <Field label="Aulas confirmadas por grau" full><input type="number" min={1} max={100000} value={aulas??''} placeholder="Ex.: 30" onChange={e=>setAulas(e.target.value?Number(e.target.value):null)}/></Field>
      <p className="helper field-full">Intervalos da mesma faixa não podem se sobrepor. A regra geral atende as demais idades permitidas pela categoria. Sem uma meta de aulas, a promoção por critérios fica indisponível; o ajuste manual permanece na ficha.</p>
    </fieldset><div className="form-actions"><Button type="submit" disabled={busy||inativo}>{busy?'Salvando…':'Salvar regra'}</Button></div></form>
    {rows.length>0&&<div className="graduacao-rule-list"><h3>Regras cadastradas</h3>{rows.slice().sort((a,b)=>(a.idadeMinima??-1)-(b.idadeMinima??-1)).map(r=><div key={r.id} className="graduacao-rule-row"><div><strong>{r.idadeMinima==null?'Geral':intervaloIdades(r.idadeMinima,r.idadeMaxima)}</strong><p className="helper">{r.aulasPorGrau==null?'Sem meta de aulas':`${r.aulasPorGrau} aulas por grau`}</p></div><div className="graduacao-actions"><Button variant="secondary" disabled={busy} onClick={()=>escolher(r.idadeMinima==null?'geral':r.id)}>Editar</Button><Button variant="secondary" disabled={busy} onClick={()=>{setExcluir(r);setError('');}}>Excluir</Button></div></div>)}</div>}
    {excluir&&<div className="graduacao-rule-delete"><p>Excluir a regra {excluir.idadeMinima==null?'geral':intervaloIdades(excluir.idadeMinima,excluir.idadeMaxima)}? Após excluir um intervalo, a regra geral poderá ser aplicada a essas idades.</p><div className="graduacao-actions"><Button variant="secondary" disabled={busy} onClick={()=>setExcluir(null)}>Voltar</Button><Button variant="danger" disabled={busy} onClick={()=>void remover()}>Confirmar exclusão da regra</Button></div></div>}
  </>}</section>;
}
