import {useCallback,useEffect,useRef,useState} from 'react';
import type {PainelAniversariantes} from '@tatame/shared';
import {api} from './lib';
export function useAniversariantes(periodo:'dia'|'semana'='dia'){
 const [dados,setDados]=useState<PainelAniversariantes|null>(null),[erro,setErro]=useState('');
 const sequencia=useRef(0);
 const carregar=useCallback(async()=>{
  const id=++sequencia.current;
  try{const r=await api<PainelAniversariantes>('/equipe/aniversariantes?periodo='+periodo);if(id===sequencia.current){setDados(r);setErro('');}}
  catch{if(id===sequencia.current){setDados(null);setErro('Não foi possível atualizar os aniversariantes.');}}
 },[periodo]);
 useEffect(()=>{void carregar();const atualizar=()=>{if(!document.hidden)void carregar();};const timer=window.setInterval(atualizar,60000);window.addEventListener('focus',atualizar);document.addEventListener('visibilitychange',atualizar);return()=>{sequencia.current++;window.clearInterval(timer);window.removeEventListener('focus',atualizar);document.removeEventListener('visibilitychange',atualizar);};},[carregar]);
 return {dados,erro,carregar};
}
