import {Router} from 'express';
import {z} from 'zod';
import type {Repository} from '../../repository.js';
import {HttpError} from '../../http-error.js';
import {today} from '../../domain.js';
import {usuarioAtual} from '../auth/routes.js';
import {aniversarioSchema,lerAniversarios,textoAniversario,contatosAniversario,configurarAniversarios} from './aniversarios.js';
import {credenciaisModelos,consultarModeloAniversario,submeterModeloAniversario} from './modelos.js';

/** Montado depois da proteção administrativa; não contém endpoint de disparo manual. */
export function aniversariosRouter(repo:Repository){
  const router=Router();
  router.get('/',async(_req,res)=>{
    let servidorHabilitado=false;
    try{servidorHabilitado=Boolean(configurarAniversarios(process.env));}catch{/* Diagnóstico sem expor credenciais. */}
    res.json({...await lerAniversarios(repo),servidorHabilitado});
  });
  router.put('/',async(req,res)=>{
    const {consentimentoConfirmado,...dados}=aniversarioSchema.extend({consentimentoConfirmado:z.boolean().default(false)}).parse(req.body);
    const atual=await lerAniversarios(repo);
    for(const [id,numero] of Object.entries(dados.autorizacoes)){
      if(atual.autorizacoes[id]===numero)continue;
      if(!consentimentoConfirmado)throw new HttpError(400,'Confirme a autorização dos contatos adicionados.');
      if(!(await contatosAniversario(repo,id,today())).includes(numero))throw new HttpError(400,'O telefone deve pertencer ao aluno ativo ou ao responsável vinculado.');
    }
    if(dados.ativo)await textoAniversario(repo);
    await repo.saveAniversarios({id:'principal',dados:JSON.stringify(dados),atualizadoPorId:usuarioAtual(res).id,atualizadoEm:new Date().toISOString()});
    res.json(dados);
  });
  router.get('/candidatos',async(_req,res)=>{
    const candidatos=await Promise.all((await repo.list('Aluno')).filter(a=>a.situacao==='ativo').map(async a=>({id:a.id,nome:a.nome,telefones:await contatosAniversario(repo,a.id,today())})));
    res.json(candidatos);
  });
  router.get('/modelo',async(_req,res)=>res.json(await consultarModeloAniversario(credenciaisModelos(process.env),await textoAniversario(repo))));
  router.post('/modelo',async(req,res)=>{
    z.object({}).strict().parse(req.body);
    res.json(await submeterModeloAniversario(credenciaisModelos(process.env),await textoAniversario(repo)));
  });
  router.get('/historico',async(_req,res)=>res.json((await repo.list('DisparoAniversario')).sort((a,b)=>b.atualizadoEm.localeCompare(a.atualizadoEm)).slice(0,30).map(({destinoHash,...d})=>d)));
  return router;
}
