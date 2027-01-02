export interface AjusteFoto { zoom:number; x:number; y:number }
export const ajusteInicial:AjusteFoto={zoom:1,x:0,y:0};
export function retanguloFoto(largura:number,altura:number,ajuste:AjusteFoto,lado=256){
  if(![largura,altura,lado,ajuste.zoom,ajuste.x,ajuste.y].every(Number.isFinite)||largura<=0||altura<=0||lado<=0)throw new Error('Foto inválida.');
  const escala=Math.min(lado/largura,lado/altura)*Math.max(.5,ajuste.zoom);
  const w=largura*escala,h=altura*escala;
  return {x:(lado-w)/2+Math.max(-.5,Math.min(.5,ajuste.x))*2*Math.max(lado/2,(w-lado)/2),y:(lado-h)/2+Math.max(-.5,Math.min(.5,ajuste.y))*2*Math.max(lado/2,(h-lado)/2),largura:w,altura:h};
}
