export type DadosCobranca = {nome:string;data:string;link:string};
const marcador=/\{(nome|data|link)\}/g;
export function marcadoresCobranca(texto:string){return [...texto.matchAll(marcador)].map(m=>m[1] as keyof DadosCobranca);}
export function textoCobrancaValido(texto:string){
 const campos=marcadoresCobranca(texto);
 return campos.filter(c=>c==='link').length===1&&new Set(campos).size===campos.length&&!/[{}]/.test(texto.replace(marcador,''));
}
export function corpoModeloCobranca(texto:string){let i=0;return texto.replace(marcador,()=>`{{${++i}}}`);}
export function preencherCobranca(texto:string,dados:DadosCobranca){return texto.replace(marcador,(_,campo:keyof DadosCobranca)=>dados[campo]);}
export function dadosCobranca(nome:string,vencimento:string,link:string):DadosCobranca{
 return {nome:nome.trim().split(/\s+/)[0],data:vencimento.split('-').reverse().join('/'),link};
}
