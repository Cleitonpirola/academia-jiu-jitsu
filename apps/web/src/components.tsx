import {AvatarFoto} from './components/FotoPerfil';
import { nomeGrau, useGraduacoes } from './graduacoes';
import { imagemDaFaixa } from './imagens-faixas';
import { aparenciaFaixa, faixaPadrao } from '@tatame/shared';
import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { X, ChevronLeft, ChevronRight, Inbox, type LucideIcon } from 'lucide-react';
import { monthOffset, today } from './lib';
export function Button({children,variant='primary',className='',...props}:ButtonHTMLAttributes<HTMLButtonElement>&{variant?:'primary'|'secondary'|'danger'|'ghost'}) { return <button type="button" className={`btn btn-${variant} ${className}`} {...props}>{children}</button>; }
export function Modal({title,description,children,onClose,wide=false,closeOnBackdrop=false,className=''}:{title:string;description?:string;children:ReactNode;onClose:()=>void;wide?:boolean;closeOnBackdrop?:boolean;className?:string}) {
  const ref=useRef<HTMLDialogElement>(null);
  const titleId=useId();
  useEffect(()=>{ref.current?.showModal();return()=>ref.current?.close();},[]);
  const panelClass = ['modal', wide && 'modal-wide', className].filter(Boolean).join(' ');
  const content = <>
    <div className="modal-header">
      <div><h2 id={titleId}>{title}</h2>{description && <p>{description}</p>}</div>
      <button type="button" className="icon-btn" aria-label="Fechar janela" onClick={onClose}><X size={20}/></button>
    </div>
    <div className="modal-body">{children}</div>
  </>;
  return <dialog ref={ref} className={closeOnBackdrop ? 'modal-overlay' : panelClass}
    onCancel={event => {
      if (event.target !== event.currentTarget) return;
      event.preventDefault();
      onClose();
    }} aria-labelledby={titleId}>
    {closeOnBackdrop ? <>
      <div className="modal-overlay-backdrop" aria-hidden="true" onClick={onClose}/>
      <div className={panelClass}>{content}</div>
    </> : content}
  </dialog>;
}
export function Field({label,children,full=false}:{label:string;children:ReactNode;full?:boolean}) { return <label className={`field ${full?'field-full':''}`}><span>{label}</span>{children}</label>; }
export function FormError({message}:{message:string}) { return message?<div className="form-error" role="alert">{message}</div>:null; }
export function Badge({value}:{value:string}) { const labels:Record<string,string>={ativo:'Ativo',inativo:'Inativo',trancada:'Matrícula trancada',pago:'Pago',cancelado:'Cancelado',pendente:'Pendente',atrasado:'Atrasado',bolsista:'Bolsista',pausada:'Pausada pela bolsa',baixo:'Baixo',medio:'Médio',alto:'Alto'};return <span className={`badge badge-${value}`}><i/>{labels[value]||value}</span>; }
export function Belt({value,grauId,grauNumero,mostrarGrau=true}:{
  value:string; grauId?:string|null; grauNumero?:number|null; mostrarGrau?:boolean;
}) {
  const faixa = useGraduacoes()?.faixas.find(f => f.nome === value);
  const grau = grauNumero === undefined ? faixa?.graus.find(g => g.id === grauId)?.numero : grauNumero;
  const imagem = imagemDaFaixa(value, grau, faixa?.referenciaVisual);
  const visualPadrao = faixaPadrao(faixa?.referenciaVisual ?? value);
  const faixaPreta = (visualPadrao && 'base' in visualPadrao ? visualPadrao.base : visualPadrao?.nome) === 'Preta';
  return <span className={`belt belt-${value.toLowerCase()}`}>
    {imagem ? <span className="belt-arte" aria-hidden="true"><span style={{aspectRatio:`${imagem.larguraRecorte}/${imagem.alturaRecorte}`}}>
      <img src={imagem.url} alt="" loading="lazy" decoding="async" draggable={false} style={{
        width:`${100*imagem.largura/imagem.larguraRecorte}%`,
        left:`${-100*imagem.x/imagem.larguraRecorte}%`,
        top:`${-100*imagem.y/imagem.alturaRecorte}%`,
      }}/>
    </span></span> : <i className="belt-amostra" style={{background:aparenciaFaixa(faixa??{nome:value}).fundo}} aria-hidden="true">
      <span className={faixaPreta ? 'belt-tarja belt-tarja-vermelha' : 'belt-tarja'}>
        {grau != null && (grau > 6 ? <span className="belt-graus-total">{grau}</span>
          : Array.from({length:grau}, (_, i) => <span className="belt-grau" key={i}/>))}
      </span>
    </i>}
    <span>{value}{mostrarGrau && grau != null ? ` · ${nomeGrau(grau)}` : null}</span>
  </span>;
}
export function Person({name,secondary,alunoId}:{name:string;secondary?:string;alunoId?:string}) {return <div className="person"><AvatarFoto nome={name} src={alunoId?`/api/equipe/alunos/${alunoId}/foto`:null}/><div><strong>{name}</strong>{secondary&&<small>{secondary}</small>}</div></div>;}
export function Empty({title='Nenhum registro encontrado',description='Os registros aparecerão aqui.',action}:{title?:string;description?:string;action?:ReactNode}) {return <div className="empty"><span><Inbox size={28}/></span><h3>{title}</h3><p>{description}</p>{action}</div>;}
export function Stat({label,value,note,icon:Icon,tone='green'}:{label:string;value:ReactNode;note:string;icon:LucideIcon;tone?:string}) {return <div className="stat"><div className="stat-top"><span>{label}</span><i className={`stat-icon tone-${tone}`}><Icon size={19}/></i></div><strong>{value}</strong><small>{note}</small></div>;}
export function MonthPicker({value,onChange}:{value:string;onChange:(v:string)=>void}) {return <div className="month-picker"><button aria-label="Mês anterior" onClick={()=>onChange(monthOffset(value,-1))}><ChevronLeft size={17}/></button><input type="month" aria-label="Mês de referência" value={value} max={today().slice(0,7)} onChange={e=>{if(e.target.value && e.target.value<=today().slice(0,7)) onChange(e.target.value);}}/><button aria-label="Próximo mês" disabled={value>=today().slice(0,7)} onClick={()=>onChange(monthOffset(value,1))}><ChevronRight size={17}/></button></div>;}
export function Pagination({page,total,size=10,onChange}:{page:number;total:number;size?:number;onChange:(n:number)=>void}) {const pages=Math.max(1,Math.ceil(total/size));const p=Math.min(page,pages);return <div className="pagination"><span>{total?`${(p-1)*size+1}–${Math.min(p*size,total)} de ${total} registros`:'0 registros'}</span><div><button aria-label="Página anterior" disabled={p<=1} onClick={()=>onChange(p-1)}><ChevronLeft size={17}/></button><span>{p} / {pages}</span><button aria-label="Próxima página" disabled={p>=pages} onClick={()=>onChange(p+1)}><ChevronRight size={17}/></button></div></div>;}
