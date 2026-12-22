import {useEffect,useId,useRef,useState} from 'react';
import {ChevronDown} from 'lucide-react';
import type {FuncaoDocente} from '@tatame/shared';
import {fold} from '../lib';
import './selecionar-aluno-equipe.css';

export type CandidatoEquipe={id:string;nome:string;funcao:FuncaoDocente};
const rotulo=(aluno:CandidatoEquipe)=>`${aluno.nome} · ${aluno.funcao==='instrutor'?'Instrutor':'Professor'}`;
export function SelecionarAlunoEquipe({candidatos,value,onChange,disabled=false}:{candidatos:CandidatoEquipe[];value:string;onChange:(id:string)=>void;disabled?:boolean}){
  const id=useId(),raiz=useRef<HTMLDivElement>(null),lista=useRef<HTMLUListElement>(null);
  const [consulta,setConsulta]=useState(''),[aberto,setAberto]=useState(false),[ativo,setAtivo]=useState(0);
  const selecionado=candidatos.find(a=>a.id===value);
  const resultados=candidatos.filter(a=>fold(a.nome).includes(fold(consulta.trim())));
  const mostrar=aberto&&!disabled;
  useEffect(()=>{
    if(!mostrar)return;
    const fechar=(event:PointerEvent)=>{if(event.target instanceof Node&&!raiz.current?.contains(event.target))setAberto(false);};
    document.addEventListener('pointerdown',fechar);
    return()=>document.removeEventListener('pointerdown',fechar);
  },[mostrar]);
  useEffect(()=>{if(mostrar)lista.current?.querySelector('[data-active="true"]')?.scrollIntoView({block:'nearest'});},[ativo,mostrar,consulta]);
  const escolher=(aluno:CandidatoEquipe)=>{onChange(aluno.id);setConsulta('');setAberto(false);};
  return <div className="field aluno-equipe-campo" ref={raiz} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setAberto(false);}}>
    <label htmlFor={id}>Aluno</label>
    <div className="aluno-equipe-controle">
      <input id={id} role="combobox" aria-autocomplete="list" aria-expanded={mostrar} aria-controls={`${id}-lista`}
        aria-activedescendant={mostrar&&resultados[ativo]?`${id}-opcao-${ativo}`:undefined}
        autoComplete="off" placeholder="Digite ou selecione o aluno" disabled={disabled} required
        value={selecionado?rotulo(selecionado):consulta}
        onFocus={event=>{setAberto(true);setAtivo(Math.max(0,resultados.findIndex(a=>a.id===value)));if(selecionado)event.currentTarget.select();}}
        onClick={()=>setAberto(true)}
        onChange={event=>{setConsulta(event.target.value);onChange('');setAtivo(0);setAberto(true);}}
        onKeyDown={event=>{
          if(event.key==='ArrowDown'||event.key==='ArrowUp'){
            event.preventDefault();setAberto(true);
            setAtivo(i=>!mostrar?(event.key==='ArrowDown'?0:Math.max(0,resultados.length-1)):Math.max(0,Math.min(resultados.length-1,i+(event.key==='ArrowDown'?1:-1))));
          }else if(event.key==='Enter'&&mostrar){event.preventDefault();if(resultados[ativo])escolher(resultados[ativo]);}
          else if(event.key==='Escape'&&mostrar){event.preventDefault();event.stopPropagation();setAberto(false);}
        }}/>
      <ChevronDown size={17} aria-hidden="true"/>
    </div>
    {mostrar&&<div className="aluno-equipe-resultados">
      <ul id={`${id}-lista`} ref={lista} role="listbox" aria-label="Alunos disponíveis">
        {resultados.map((aluno,index)=><li key={aluno.id} id={`${id}-opcao-${index}`} role="option"
          aria-selected={index===ativo} data-active={index===ativo} onPointerDown={event=>event.preventDefault()}
          onPointerMove={event=>{if(event.pointerType==='mouse')setAtivo(index);}} onClick={()=>escolher(aluno)}>{rotulo(aluno)}</li>)}
      </ul>
      {!resultados.length&&<p role="status">Nenhum aluno encontrado.</p>}
    </div>}
  </div>;
}
