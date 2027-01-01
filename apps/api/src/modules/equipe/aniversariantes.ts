import {Router} from 'express';
import {z} from 'zod';
import {listarAniversariantes,semanaAniversariantes} from '@tatame/shared';
import type {Repository} from '../../repository.js';
import {today} from '../../domain.js';
import {usuarioAtual} from '../auth/routes.js';
import {HttpError} from '../../http-error.js';
export function aniversariantesEquipeRouter(repo:Repository,diaAtual=today){
 const router=Router();
 router.get('/aniversariantes',async(req,res)=>{
  const {periodo}=z.object({periodo:z.enum(['dia','semana']).default('dia')}).strict().parse(req.query);
  if(periodo==='semana'&&!['admin','professor'].includes(usuarioAtual(res).perfil))throw new HttpError(403,'A visão semanal é exclusiva da equipe técnica.');
  const usuario=usuarioAtual(res),dia=diaAtual();
  const intervalo=periodo==='semana'?semanaAniversariantes(dia):{inicio:dia,fim:dia};
  const [alunos,ciencia]=await Promise.all([repo.list('Aluno'),repo.get('CienciaAniversariantes',usuario.id+':'+dia)]);
  res.set('Cache-Control','private, no-store').json({usuarioId:usuario.id,dia,...intervalo,aniversariantes:listarAniversariantes(alunos,intervalo.inicio,intervalo.fim),ciente:Boolean(ciencia)});
 });
 router.put('/aniversariantes/ciencia',async(req,res)=>{
  const {dia}=z.object({dia:z.string().regex(/^\d{4}-\d{2}-\d{2}$/)}).strict().parse(req.body),atual=diaAtual();
  if(dia!==atual)throw new HttpError(409,'O dia mudou. Atualize os aniversariantes.');
  const usuario=usuarioAtual(res);
  await repo.saveCienciaAniversariantes({id:usuario.id+':'+dia,usuarioId:usuario.id,dia,criadoEm:new Date().toISOString()});
  res.set('Cache-Control','private, no-store').json({dia,ciente:true});
 });
 return router;
}
