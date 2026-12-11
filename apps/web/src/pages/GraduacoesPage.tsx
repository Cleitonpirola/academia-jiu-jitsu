import { useState, type FormEvent } from 'react';
import { Award, Plus, Pencil, Trash2 } from 'lucide-react';
import { aparenciaFaixa, gruposGraduacao, intervaloIdades, type PadraoVisualFaixa, type CategoriaGraduacao, type CategoriaGraduacaoInput, type FaixaGraduacaoView, type FaixaGraduacaoInput } from '@tatame/shared';
import { Belt, Button, Empty, Field, FormError, Modal, Badge } from '../components';
import { useGraduacoes } from '../graduacoes';
import { api } from '../lib';
import { RegraGraduacaoEditor } from '../components/RegraGraduacaoEditor';

type Edicao = {tipo:'categoria';row:CategoriaGraduacao|null}|{tipo:'faixa';row:FaixaGraduacaoView|null;categoriaId?:string};
type Exclusao = {tipo:'categorias'|'faixas';id:string;nome:string};

export function GraduacoesPage(){
  const catalogo=useGraduacoes();
  const [selecionada,setSelecionada]=useState(''),[edicao,setEdicao]=useState<Edicao|null>(null),[exclusao,setExclusao]=useState<Exclusao|null>(null);
  const [error,setError]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
  const faixas=catalogo?.faixas??[],categorias=catalogo?.categorias??[],faixa=faixas.find(f=>f.id===selecionada);
  const excluir=async()=>{
    if(!exclusao)return;setBusy(true);setError('');
    try{await api(`/graduacoes/${exclusao.tipo}/${exclusao.id}`,{method:'DELETE'});setExclusao(null);await catalogo?.reload();setNotice('Cadastro excluído.');}
    catch(e){setError((e as Error).message);}finally{setBusy(false);}
  };
  const card=(f:FaixaGraduacaoView)=><article className="card" key={f.id}><div className="graduacao-faixa-cabecalho" title={f.nome}><Belt value={f.nome}/>{f.situacao==='inativo'&&<Badge value="inativo"/>}</div><div className="graduacao-actions"><Button variant="secondary" onClick={()=>setSelecionada(f.id)} aria-label={`Configurar aulas da faixa ${f.nome}`}><Award size={15}/>Configurar aulas</Button><Button variant="secondary" aria-label={`Editar faixa ${f.nome}`} onClick={()=>setEdicao({tipo:'faixa',row:f})}><Pencil size={14}/></Button><Button variant="secondary" aria-label={`Excluir faixa ${f.nome}`} onClick={()=>{setError('');setExclusao({tipo:'faixas',id:f.id,nome:f.nome});}}><Trash2 size={14}/></Button></div></article>;
  return <>
    <div className="page-heading"><div><div className="eyebrow">A EVOLUÇÃO NO TATAME</div><h1>Regras de graduação<span className="heading-dot">.</span></h1><p>Organize categorias, idades, faixas e aulas por grau.</p></div><div className="graduacao-actions"><Button variant="secondary" onClick={()=>setEdicao({tipo:'categoria',row:null})}><Plus size={16}/>Nova categoria</Button><Button onClick={()=>setEdicao({tipo:'faixa',row:null})}><Plus size={16}/>Nova faixa</Button></div></div>
    <FormError message={catalogo?.error??''}/>{notice&&<p className="portal-notice" role="status">{notice}</p>}
    <p className="helper">As idades orientam as regras de evolução; a faixa do aluno continua sendo escolhida pelo professor. Faixas com histórico podem ser inativadas para preservar os registros.</p>
    {catalogo?.error?<Button variant="secondary" onClick={()=>void catalogo.reload()}>Tentar carregar catálogo</Button>:!catalogo||catalogo.loading&&!faixas.length?<p>Consultando catálogo…</p>:<>
      {gruposGraduacao(faixas,categorias).map(grupo=>{
        const categoria=categorias.find(c=>c.id===grupo.id);
        if(!categoria&&!grupo.faixas.length)return null;
        if(!categoria)return <details className="faixa-categoria graduacao-anteriores" key={grupo.id}><summary>{grupo.nome} · {grupo.faixas.length}</summary><p className="helper">Faixas anteriores preservadas. Você pode editá-las, vinculá-las a uma categoria ou excluir as que não possuem vínculos.</p><div className="faixa-catalogo">{grupo.faixas.map(card)}</div></details>;
        return <section className="faixa-categoria" key={grupo.id}>
          <div className="graduacao-category-heading"><div><h2>{grupo.nome}</h2>{categoria&&<p className="helper">{intervaloIdades(categoria.idadeMinima,categoria.idadeMaxima)}{categoria.situacao==='inativo'?' · Inativa':''}</p>}</div>
            {categoria&&<div className="graduacao-actions"><Button variant="secondary" onClick={()=>setEdicao({tipo:'categoria',row:categoria})}><Pencil size={14}/>Editar categoria</Button><Button variant="secondary" aria-label={`Excluir categoria ${categoria.nome}`} onClick={()=>{setError('');setExclusao({tipo:'categorias',id:categoria.id,nome:categoria.nome});}}><Trash2 size={14}/></Button><Button variant="secondary" disabled={categoria.situacao!=='ativo'} onClick={()=>setEdicao({tipo:'faixa',row:null,categoriaId:categoria.id})}><Plus size={14}/>Faixa</Button></div>}
          </div>
          <div className="faixa-catalogo">{grupo.faixas.map(card)}</div>
          {!grupo.faixas.length&&<p className="helper">Nenhuma faixa nesta categoria. Use “Faixa” para adicionar.</p>}
        </section>;
      })}
      {!faixas.length&&!categorias.length&&<Empty title="Comece pelas categorias" description="Cadastre uma categoria e depois suas faixas."/>}
    </>}
    {faixa&&<Modal title={`Aulas por grau · ${faixa.nome}`} onClose={()=>setSelecionada('')}><RegraGraduacaoEditor key={faixa.id} faixa={faixa}/></Modal>}
    {edicao&&<Modal title={`${edicao.row?'Editar':'Nova'} ${edicao.tipo}`} onClose={()=>setEdicao(null)}><CatalogoForm key={`${edicao.tipo}:${edicao.row?.id??'nova'}`} edicao={edicao} categorias={categorias} onSaved={async()=>{setEdicao(null);await catalogo?.reload();setNotice('Cadastro salvo. Os registros anteriores dos alunos foram preservados.');}}/></Modal>}
    {exclusao&&<Modal title={`Excluir ${exclusao.tipo==='faixas'?'faixa':'categoria'}?`} onClose={()=>{if(!busy)setExclusao(null);}}><p>Excluir “{exclusao.nome}”? Cadastros com vínculos ou histórico serão protegidos. Nesse caso, use Editar e escolha Inativo.</p><FormError message={error}/><div className="form-actions"><Button variant="secondary" disabled={busy} onClick={()=>setExclusao(null)}>Voltar</Button><Button variant="danger" disabled={busy} onClick={()=>void excluir()}>{busy?'Excluindo…':'Confirmar exclusão'}</Button></div></Modal>}
  </>;
}

function CatalogoForm({edicao,categorias,onSaved}:{edicao:Edicao;categorias:CategoriaGraduacao[];onSaved:()=>Promise<void>}){
  const row=edicao.row;
  const [nome,setNome]=useState(row?.nome??''),[situacao,setSituacao]=useState(row?.situacao??'ativo');
  const [min,setMin]=useState<number|null>(edicao.tipo==='categoria'?edicao.row?.idadeMinima??null:null),[max,setMax]=useState<number|null>(edicao.tipo==='categoria'?edicao.row?.idadeMaxima??null:null);
  const [categoriaId,setCategoriaId]=useState(edicao.tipo==='faixa'?edicao.row?.categoriaId??edicao.categoriaId??'':'');
  const [cor,setCor]=useState(edicao.tipo==='faixa'?edicao.row?.cor??'#F3F4F6':'#F3F4F6');
  const visualInicial=aparenciaFaixa(edicao.tipo==='faixa'&&edicao.row?edicao.row:{nome:'',cor:'#F3F4F6'});
  const [padraoVisual,setPadraoVisual]=useState<PadraoVisualFaixa>(visualInicial.padraoVisual);
  const [corDetalhe,setCorDetalhe]=useState(visualInicial.corDetalhe);
  const previa=aparenciaFaixa({nome,cor,padraoVisual,corDetalhe});
  const [limite,setLimite]=useState<number|null>(edicao.tipo==='faixa'&&edicao.row?edicao.row.limiteGraus??null:4);
  const [busy,setBusy]=useState(false),[error,setError]=useState('');
  const save=async(e:FormEvent)=>{
    e.preventDefault();setBusy(true);setError('');
    const comuns={nome,situacao};
    const body:CategoriaGraduacaoInput|FaixaGraduacaoInput=edicao.tipo==='categoria'?{...comuns,idadeMinima:min,idadeMaxima:max}:{...comuns,categoriaId:categoriaId||null,cor,limiteGraus:limite,padraoVisual,corDetalhe};
    try{await api(`/graduacoes/${edicao.tipo==='categoria'?'categorias':'faixas'}${row?'/'+row.id:''}`,{method:row?'PUT':'POST',body:JSON.stringify(body)});await onSaved();}
    catch(e){setError((e as Error).message);}finally{setBusy(false);}
  };
  return <form onSubmit={save}><FormError message={error}/><fieldset className="form-grid turma-form-fields" disabled={busy}>
    <Field label={edicao.tipo==='faixa'?'Nome completo da faixa':'Nome da categoria'} full><input required minLength={2} maxLength={80} value={nome} onChange={e=>setNome(e.target.value)} placeholder={edicao.tipo==='faixa'?'Ex.: Mirim Faixa Branca':'Ex.: Mirim'}/></Field>
    {edicao.tipo==='categoria'?<><Field label="Idade mínima (opcional)"><input type="number" min={0} max={max??150} value={min??''} onChange={e=>setMin(e.target.value===''?null:Number(e.target.value))}/></Field><Field label="Idade máxima (opcional)"><input type="number" min={min??0} max={150} value={max??''} onChange={e=>setMax(e.target.value===''?null:Number(e.target.value))}/></Field><p className="helper field-full">Idade em anos completos. Deixe os campos vazios para não restringir. Categorias diferentes podem atender as mesmas idades; o professor escolhe a faixa.</p></>:<><Field label="Categoria"><select value={categoriaId} onChange={e=>setCategoriaId(e.target.value)}><option value="">Sem categoria</option>{categorias.filter(c=>c.situacao==='ativo'||c.id===categoriaId).map(c=><option key={c.id} value={c.id}>{c.nome}{c.situacao==='inativo'?' · Inativa':''}</option>)}</select></Field><Field label="Cor principal"><input type="color" value={cor} onChange={e=>setCor(e.target.value)}/></Field><Field label="Desenho da faixa"><select value={padraoVisual==='blocos'?'preservar':padraoVisual} onChange={e=>setPadraoVisual(e.target.value as PadraoVisualFaixa)}>{padraoVisual==='blocos'&&<option value="preservar" disabled>Manter desenho anterior</option>}<option value="lisa">Lisa</option><option value="listra">Listra central</option></select></Field>{padraoVisual!=='lisa'&&<Field label="Cor do detalhe"><input type="color" value={corDetalhe} onChange={e=>setCorDetalhe(e.target.value)}/></Field>}<div className="field field-full faixa-previa"><span>Prévia da faixa</span><div role="img" aria-label={`Prévia: ${nome||'Nova faixa'} · ${padraoVisual==='lisa'?'Lisa':padraoVisual==='listra'?'Listra central':'Desenho anterior'}`} className="faixa-previa-desenho" style={{background:previa.fundo}}/><strong>{nome||'Nova faixa'}</strong><p className="helper">O desenho e as cores são escolhidos aqui. Alterar o nome não modifica a aparência.</p></div><Field label="Limite de graus"><input type="number" min={0} max={99} value={limite??''} placeholder="Sem limite definido" onChange={e=>setLimite(e.target.value===''?null:Number(e.target.value))}/></Field><p className="helper field-full">Faixas coloridas normalmente usam 4 graus. A preta pode usar 6. Configure o limite conforme a regra adotada pela academia. A mudança não remove graus já cadastrados.</p></>}
    <Field label="Situação"><select value={situacao} onChange={e=>setSituacao(e.target.value as 'ativo'|'inativo')}><option value="ativo">Ativo</option><option value="inativo">Inativo</option></select></Field>
  </fieldset><div className="form-actions"><Button type="submit" disabled={busy}>{busy?'Salvando…':'Salvar'}</Button></div></form>;
}
