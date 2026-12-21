import {Router} from 'express';
import {randomUUID} from 'node:crypto';
import {z} from 'zod';
import type {Repository} from '../../repository.js';
import type {Usuario} from '../auth/models.js';
import type {ProfessorView} from '@tatame/shared';
import {newToken,tokenHash} from '../auth/password.js';
import {HttpError} from '../../http-error.js';

const cadastro=z.object({nome:z.string().trim().min(2).max(120),email:z.string().trim().toLowerCase().email().max(180)}).strict();
const view=(u:Usuario):ProfessorView=>({id:u.id,nome:u.nome,email:u.email,ativo:!u.desativadoEm,acessoAtivado:Boolean(u.senhaHash)});
export function professoresRouter(repo:Repository){
  const router=Router();
  const obter=async(id:unknown)=>{const u=await repo.get('Usuario',z.string().uuid().parse(id));if(!u||u.perfil!=='professor')throw new HttpError(404,'Professor não encontrado.');return u;};
  router.get('/',async(_req,res)=>res.json((await repo.list('Usuario')).filter(u=>u.perfil==='professor').map(view).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'))));
  router.post('/',async(req,res)=>{
    const input=cadastro.parse(req.body),token=newToken(),expiraEm=new Date(Date.now()+24*3600_000).toISOString();
    const u=await repo.insert('Usuario',{id:randomUUID(),...input,perfil:'professor',alunoId:null,senhaHash:null,conviteHash:tokenHash(token),conviteExpiraEm:expiraEm,criadoEm:new Date().toISOString(),desativadoEm:null});
    res.status(201).json({professor:view(u),token,expiraEm});
  });
  router.post('/:id/convite',async(req,res)=>{
    const u=await obter(req.params.id);if(u.desativadoEm)throw new HttpError(409,'Reative o professor antes de gerar o convite.');
    if(u.senhaHash)throw new HttpError(409,'A conta já está ativa. Use Esqueci minha senha no login.');
    const token=newToken(),expiraEm=new Date(Date.now()+24*3600_000).toISOString();
    await repo.update('Usuario',u.id,{conviteHash:tokenHash(token),conviteExpiraEm:expiraEm});
    res.status(201).json({token,expiraEm});
  });
  router.patch('/:id/situacao',async(req,res)=>{
    const {ativo}=z.object({ativo:z.boolean()}).strict().parse(req.body),u=await obter(req.params.id);
    // Invalidar no cadastro primeiro: sessões existentes já serão recusadas na próxima requisição.
    const atualizado=await repo.update('Usuario',u.id,{desativadoEm:ativo?null:new Date().toISOString(),...(!ativo?{conviteHash:null,conviteExpiraEm:null}:{})});
    for(const s of await repo.list('Sessao'))if(s.usuarioId===u.id)await repo.remove('Sessao',s.id);
    res.json(view(atualizado));
  });
  return router;
}
