import {corpoModeloCobranca,marcadoresCobranca} from './personalizacao-cobranca.js';
import {createHash} from 'node:crypto';
import {HttpError} from '../../http-error.js';

type Credenciais = {versao:string;token:string;contaId?:string};
type Modelo = {name?:string;status?:string;category?:string;language?:string;components?:{type:string;text?:string}[]};
export const nomeModeloCobranca = (texto:string) => 'tatame_cobranca_' + createHash('sha256').update(texto).digest('hex').slice(0,20);
const corpo = corpoModeloCobranca;
async function chamar(config:Credenciais, query:string, init:RequestInit={}, request=fetch) {
  if (!config.contaId || !/^\d{5,25}$/.test(config.contaId)) throw new HttpError(503,'Configure a conta comercial do WhatsApp no servidor.');
  try {
    const r=await request(`https://graph.facebook.com/${config.versao}/${config.contaId}/message_templates${query}`,{
      ...init,redirect:'error',signal:AbortSignal.timeout(8000),
      headers:{Authorization:`Bearer ${config.token}`,'Content-Type':'application/json'},
    });
    if(!r.ok)throw new Error();
    return await r.json() as {data?:Modelo[];id?:string;status?:string;category?:string};
  } catch {throw new HttpError(502,'Não foi possível consultar ou enviar o modelo à Meta. Tente novamente.');}
}
export async function consultarModeloCobranca(config:Credenciais,texto:string,request=fetch) {
  const nome=nomeModeloCobranca(texto);
  const resposta=await chamar(config,'?'+new URLSearchParams({name:nome,fields:'name,status,category,language,components'}),{},request);
  const modelo=resposta.data?.find(m=>m.name===nome&&m.language==='pt_BR');
  const confere=modelo?.components?.length===1&&modelo.components[0].type==='BODY'&&modelo.components[0].text===corpo(texto);
  return {nome,situacao:modelo?.status??'RASCUNHO',categoria:modelo?.category??null,
    aprovado:Boolean(confere&&modelo?.status==='APPROVED'&&modelo?.category==='UTILITY')};
}
export async function submeterModeloCobranca(config:Credenciais,texto:string,origemApp:string,request=fetch) {
  const atual=await consultarModeloCobranca(config,texto,request);
  if(atual.situacao!=='RASCUNHO')return atual;
  await chamar(config,'',{method:'POST',body:JSON.stringify({name:atual.nome,language:'pt_BR',category:'UTILITY',allow_category_change:false,
    components:[{type:'BODY',text:corpo(texto),example:{body_text:[marcadoresCobranca(texto).map(c=>({nome:'Ana',data:'10/02/2027',link:origemApp})[c])]}}],
  })},request);
  return consultarModeloCobranca(config,texto,request);
}
export function credenciaisModelos(env:NodeJS.ProcessEnv):Credenciais {
  const {META_WHATSAPP_VERSAO:versao,META_WHATSAPP_TOKEN:token,META_WHATSAPP_CONTA_ID:contaId}=env;
  if(!versao||!/^v\d+\.0$/.test(versao)||!token||!contaId)throw new HttpError(503,'Conclua a configuração oficial do WhatsApp no servidor.');
  return {versao,token,contaId};
}

export const nomeModeloAniversario=(texto:string)=>'tatame_aniversario_'+createHash('sha256').update(texto).digest('hex').slice(0,20);
export async function consultarModeloAniversario(config:Credenciais,texto:string,request=fetch){
  const nome=nomeModeloAniversario(texto);
  const resposta=await chamar(config,'?'+new URLSearchParams({name:nome,fields:'name,status,category,language,components'}),{},request);
  const modelo=resposta.data?.find(m=>m.name===nome&&m.language==='pt_BR');
  const confere=modelo?.components?.length===1&&modelo.components[0].type==='BODY'&&modelo.components[0].text===texto.replace('{nome}','{{1}}');
  return {nome,situacao:modelo?.status??'RASCUNHO',categoria:modelo?.category??null,aprovado:Boolean(confere&&modelo?.status==='APPROVED'&&modelo?.category==='MARKETING')};
}
export async function submeterModeloAniversario(config:Credenciais,texto:string,request=fetch){
  const atual=await consultarModeloAniversario(config,texto,request);
  if(atual.situacao!=='RASCUNHO')return atual;
  await chamar(config,'',{method:'POST',body:JSON.stringify({name:atual.nome,language:'pt_BR',category:'MARKETING',allow_category_change:false,components:[{type:'BODY',text:texto.replace('{nome}','{{1}}'),example:{body_text:[['Ana']]}}]})},request);
  return consultarModeloAniversario(config,texto,request);
}
