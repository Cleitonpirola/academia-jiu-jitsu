import {useRef,useState,type PointerEvent,type KeyboardEvent} from 'react';
import {Button,Field,FormError,Modal} from '../components';
import {ajusteInicial,retanguloFoto,type AjusteFoto} from '../enquadramento-foto';

export interface FotoOriginal {url:string;imagem:HTMLImageElement}
export function EnquadrarFoto({foto,onClose,onApply}:{foto:FotoOriginal;onClose:()=>void;onApply:(imagem:string)=>void}){
  const [ajuste,setAjuste]=useState<AjusteFoto>({...ajusteInicial}),[erro,setErro]=useState('');
  const atual=useRef(ajuste),pontos=useRef(new Map<number,{x:number;y:number}>());
  const gesto=useRef<{centro:{x:number;y:number};distancia:number;ajuste:AjusteFoto}|null>(null);
  const largura=foto.imagem.naturalWidth,altura=foto.imagem.naturalHeight,maxZoom=Math.max(5,largura/altura,altura/largura);
  const mudar=(next:AjusteFoto)=>{const value={zoom:Math.max(.5,Math.min(maxZoom,next.zoom)),x:Math.max(-.5,Math.min(.5,next.x)),y:Math.max(-.5,Math.min(.5,next.y))};atual.current=value;setAjuste(value);};
  const posicao=()=>{const [a,b]=[...pontos.current.values()];return a?{centro:b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2}:a,distancia:b?Math.hypot(a.x-b.x,a.y-b.y):0}:null;};
  const iniciar=()=>{const p=posicao();gesto.current=p?{...p,ajuste:{...atual.current}}:null;};
  const tocar=(event:PointerEvent<HTMLDivElement>)=>{if(event.pointerType==='mouse'&&event.button!==0||pontos.current.size>=2)return;event.preventDefault();event.currentTarget.focus();event.currentTarget.setPointerCapture(event.pointerId);pontos.current.set(event.pointerId,{x:event.clientX,y:event.clientY});iniciar();};
  const mover=(event:PointerEvent<HTMLDivElement>)=>{if(!pontos.current.has(event.pointerId))return;pontos.current.set(event.pointerId,{x:event.clientX,y:event.clientY});const p=posicao(),inicio=gesto.current;if(!p||!inicio)return;const lado=event.currentTarget.getBoundingClientRect().width,zoom=Math.max(.5,Math.min(maxZoom,inicio.distancia>0?inicio.ajuste.zoom*p.distancia/inicio.distancia:inicio.ajuste.zoom)),r=retanguloFoto(largura,altura,{...inicio.ajuste,zoom},lado);mudar({zoom,x:inicio.ajuste.x+(p.centro.x-inicio.centro.x)/(2*Math.max(lado/2,(r.largura-lado)/2)),y:inicio.ajuste.y+(p.centro.y-inicio.centro.y)/(2*Math.max(lado/2,(r.altura-lado)/2))});};
  const soltar=(event:PointerEvent<HTMLDivElement>)=>{pontos.current.delete(event.pointerId);iniciar();};
  const teclado=(event:KeyboardEvent<HTMLDivElement>)=>{const delta:Record<string,[number,number]>={ArrowLeft:[-.02,0],ArrowRight:[.02,0],ArrowUp:[0,-.02],ArrowDown:[0,.02]};if(event.key==='Home'){event.preventDefault();mudar({...ajusteInicial});}else if(delta[event.key]){event.preventDefault();mudar({...atual.current,x:atual.current.x+delta[event.key][0],y:atual.current.y+delta[event.key][1]});}};
  const aplicar=()=>{try{const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Não foi possível preparar a foto.');const r=retanguloFoto(largura,altura,ajuste);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,256,256);ctx.drawImage(foto.imagem,r.x,r.y,r.largura,r.altura);onApply(canvas.toDataURL('image/jpeg',.82));}catch{setErro('Não foi possível preparar a foto. Tente outra imagem.');}};
  const r=retanguloFoto(largura,altura,ajuste);
  return <Modal title="Ajustar foto" onClose={onClose}><div className="enquadrar-foto">
    <div className="foto-recorte" role="group" aria-label="Enquadramento da foto. Arraste ou use as setas para mover." tabIndex={0} onPointerDown={tocar} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar} onLostPointerCapture={soltar} onKeyDown={teclado}>
      <img src={foto.url} alt="Foto para enquadrar" draggable={false} style={{left:`${r.x/256*100}%`,top:`${r.y/256*100}%`,width:`${r.largura/256*100}%`,height:`${r.altura/256*100}%`}}/><span className="foto-recorte-circulo" aria-hidden="true"/>
    </div><p className="helper">Arraste para ajustar.</p>
    <Field label="Zoom"><input aria-label="Zoom da foto" type="range" min="0.5" max={maxZoom} step="0.01" value={ajuste.zoom} onChange={e=>mudar({...ajuste,zoom:Number(e.target.value)})}/></Field>
    <div className="foto-posicao"><Field label="Horizontal"><input aria-label="Posição horizontal da foto" type="range" min="-0.5" max="0.5" step="0.01" value={ajuste.x} onChange={e=>mudar({...ajuste,x:Number(e.target.value)})}/></Field><Field label="Vertical"><input aria-label="Posição vertical da foto" type="range" min="-0.5" max="0.5" step="0.01" value={ajuste.y} onChange={e=>mudar({...ajuste,y:Number(e.target.value)})}/></Field></div>
    <div className="foto-enquadrar-acoes"><Button variant="secondary" onClick={()=>mudar({...ajusteInicial})}>Mostrar foto inteira</Button><Button variant="ghost" onClick={()=>mudar({zoom:Math.max(largura,altura)/Math.min(largura,altura),x:0,y:0})}>Preencher</Button></div>
    <FormError message={erro}/><div className="form-actions"><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button onClick={aplicar}>Usar foto</Button></div>
  </div></Modal>;
}
