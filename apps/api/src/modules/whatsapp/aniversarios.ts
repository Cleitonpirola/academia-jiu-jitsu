import {createHash} from 'node:crypto';
import {z} from 'zod';
import type {Repository, DisparoAniversario} from '../../repository.js';
import {menorDeIdade} from '../auth/familia.js';
import {janelasLembrete} from './cobranca.js';
import {consultarModeloAniversario} from './modelos.js';
import {referenciaMensagemMeta} from './webhook.js';

export const mensagemAniversarioPadrao='Parabéns pelo seu aniversário, {nome}! Que este novo ciclo traga saúde, alegria e muitas conquistas dentro e fora do tatame. Oss!';
export const telefoneBrasil=(valor:string)=>{const digitos=valor.replace(/\D/g,'');return digitos.length===10||digitos.length===11?'55'+digitos:digitos;};
const telefoneSchema=z.string().regex(/^55[1-9]\d(?:9\d{8}|[2-5]\d{7})$/);
export const textoAniversarioSchema=z.string().trim().min(10).max(400).refine(texto=>texto.split('{nome}').length===2&&!/[{}]/.test(texto.replace('{nome}','')),'Use {nome} uma vez, sem outros marcadores.');
export const aniversarioSchema=z.object({ativo:z.boolean(),horario:z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),autorizacoes:z.record(z.string().uuid(),telefoneSchema)}).strict();
export const aniversarioPadrao={ativo:false,horario:'09:00',autorizacoes:{} as Record<string,string>};
export async function lerAniversarios(repo:Pick<Repository,'get'>){
  const config=await repo.get('ConfiguracaoAniversario','principal');
  return config?aniversarioSchema.parse(JSON.parse(config.dados)):{...aniversarioPadrao,autorizacoes:{}};
}
export async function textoAniversario(repo:Pick<Repository,'get'>){
  const preferencias=await repo.get('PreferenciasAcademia','principal');
  return textoAniversarioSchema.parse(preferencias?.mensagemAniversario||mensagemAniversarioPadrao);
}
/** Nunca usa o telefone de uma criança quando o acesso pertence ao responsável. */
export async function contatosAniversario(repo:Pick<Repository,'get'|'list'>,alunoId:string,data:string){
  const aluno=await repo.get('Aluno',alunoId);
  if(!aluno||aluno.situacao!=='ativo')return [];
  const numeros=menorDeIdade(aluno,data)||aluno.acessoPrincipal==='responsavel'||aluno.possuiCelular===false
    ?(await repo.list('ResponsavelAluno')).filter(v=>v.alunoId===alunoId&&v.tipoVinculo==='responsavel').map(v=>v.telefone)
    :[aluno.telefone];
  return [...new Set(numeros.map(telefoneBrasil).filter(n=>telefoneSchema.safeParse(n).success))];
}
export type ConfigAniversarioMeta={versao:string;token:string;contaId:string;telefoneId:string};
export function configurarAniversarios(env:NodeJS.ProcessEnv):ConfigAniversarioMeta|null {
  if(env.WHATSAPP_ANIVERSARIOS!=='true')return null;
  return z.object({versao:z.string().regex(/^v\d+\.0$/),token:z.string().min(20),contaId:z.string().regex(/^\d{5,25}$/),telefoneId:z.string().regex(/^\d{5,25}$/)}).parse({versao:env.META_WHATSAPP_VERSAO,token:env.META_WHATSAPP_TOKEN,contaId:env.META_WHATSAPP_CONTA_ID,telefoneId:env.META_WHATSAPP_TELEFONE_ID});
}
/** Reserva persistente antes da chamada: reinícios e respostas ambíguas não repetem o parabéns. */
export async function processarAniversarios(repo:Repository,config:ConfigAniversarioMeta,agora=new Date(),request=fetch){
  const regras=await lerAniversarios(repo);
  if(!regras.ativo)return;
  const janela=janelasLembrete([regras.horario],agora)[0];
  if(!janela)return;
  const texto=await textoAniversario(repo);
  const alunos=(await repo.list('Aluno')).filter(a=>a.situacao==='ativo'&&a.dataNascimento<=janela.data&&a.dataNascimento.slice(5)===janela.data.slice(5)&&regras.autorizacoes[a.id]);
  if(!alunos.length)return;
  const modelo=await consultarModeloAniversario(config,texto,request);
  if(!modelo.aprovado)return;
  for(const aluno of alunos){
    const numero=regras.autorizacoes[aluno.id];
    if(!(await contatosAniversario(repo,aluno.id,janela.data)).includes(numero))continue;
    const registro:DisparoAniversario={id:`${aluno.id}:${janela.data}`,referenciaAluno:aluno.id,data:janela.data,modelo:modelo.nome,destinoHash:createHash('sha256').update(numero).digest('hex'),situacao:'reservado',motivo:null,atualizadoEm:agora.toISOString()};
    if(!await repo.reservarAniversario(registro))continue;
    const atual=await lerAniversarios(repo),cadastro=await repo.get('Aluno',aluno.id);
    if(!atual.ativo||atual.horario!==regras.horario||atual.autorizacoes[aluno.id]!==numero||await textoAniversario(repo)!==texto||!cadastro||cadastro.situacao!=='ativo'||cadastro.dataNascimento>janela.data||cadastro.dataNascimento.slice(5)!==janela.data.slice(5)||!(await contatosAniversario(repo,aluno.id,janela.data)).includes(numero)){
      await repo.update('DisparoAniversario',registro.id,{situacao:'falhou',motivo:'autorizacao_ou_configuracao_alterada'});continue;
    }
    const nome=cadastro.nome.trim().split(/\s+/)[0];
    let situacao:DisparoAniversario['situacao']='indeterminado',motivo:string|null='envio_sem_resposta';
    try{
      const r=await request(`https://graph.facebook.com/${config.versao}/${config.telefoneId}/messages`,{method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),headers:{Authorization:`Bearer ${config.token}`,'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',recipient_type:'individual',to:numero,type:'template',template:{name:modelo.nome,language:{code:'pt_BR'},components:[{type:'body',parameters:[{type:'text',text:nome}]}]}})});
      if(r.ok){const dados=await r.json() as {messages?:{id?:unknown}[]};const id=dados.messages?.[0]?.id;
        if(typeof id==='string'&&id.startsWith('wamid.')){situacao='aceito';motivo=null;console.info('WhatsApp aniversário aceite Meta',JSON.stringify({disparo:registro.id,mensagem:referenciaMensagemMeta(id)}));}
        else motivo='envio_sem_identificador';
      }else{situacao=[400,401,403,404,422,429].includes(r.status)?'falhou':'indeterminado';motivo='envio_http_'+r.status;}
    }catch{/* Não repetir uma chamada cujo aceite é desconhecido. */}
    await repo.update('DisparoAniversario',registro.id,{situacao,motivo,atualizadoEm:new Date().toISOString()});
  }
}
export function iniciarAniversarios(repo:Repository,env:NodeJS.ProcessEnv){
  let config:ConfigAniversarioMeta|null;
  try{config=configurarAniversarios(env);}catch{console.error('WhatsApp aniversários: revise a configuração do servidor.');return async()=>{};}
  if(!config)return async()=>{};
  const credenciais=config;let execucao:Promise<void>|undefined;
  const verificar=()=>{if(execucao)return;execucao=processarAniversarios(repo,credenciais).catch(()=>console.error('WhatsApp aniversários: falha ao processar ou gravar resultado.')).finally(()=>{execucao=undefined;});};
  verificar();const timer=setInterval(verificar,60_000).unref();
  return async()=>{clearInterval(timer);await execucao;};
}
