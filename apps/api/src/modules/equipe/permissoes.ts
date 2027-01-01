import type {RequestHandler} from 'express';
import {usuarioAtual} from '../auth/routes.js';
import {HttpError} from '../../http-error.js';

const camposFinanceiros=new Set(['bolsista','limiteAulasMensal','aulasRestantesMes','mesSaldoAulas']);
/** Lista fechada de rotas cadastrais. Rotas novas continuam restritas por padrão. */
export function acessoProfessor(requireAdmin:RequestHandler):RequestHandler{
  return(req,res,next)=>{
    if(usuarioAtual(res)?.perfil!=='professor')return requireAdmin(req,res,next);
    const caminho=req.path.replace(/\/$/,'');
    const cadastro=/^\/alunos(?:\/[0-9a-f-]{36})?$/i.test(caminho);
    const familia=/^\/alunos\/[0-9a-f-]{36}\/familia(?:\/(?:convidar|transferir))?$/i.test(caminho);
    if(!(cadastro||familia)||!['GET','HEAD','POST','PUT','DELETE'].includes(req.method))throw new HttpError(403,'Esta função é exclusiva da administração.');
    if(cadastro&&['POST','PUT'].includes(req.method)&&Object.keys(req.body??{}).some(k=>camposFinanceiros.has(k)||k==='primeiraMensalidade'))throw new HttpError(403,'Somente administradores podem alterar bolsas, planos ou mensalidades.');
    const json=res.json.bind(res);
    res.json=(body)=>json(JSON.parse(JSON.stringify(body,(key,value)=>camposFinanceiros.has(key)?undefined:value)));
    next();
  };
}
