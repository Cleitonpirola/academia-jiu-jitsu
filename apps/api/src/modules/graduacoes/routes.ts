import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { Repository } from '../../repository.js';
import { HttpError } from '../../http-error.js';
import { grauSchema, faixaSchema, categoriaSchema, chaveFaixa } from './rules.js';
import { contextoEvolucao, listarGraduandos } from './evolucao.js';

export function graduacoesRouter(repo:Repository,requireAdmin:import('express').RequestHandler,requireProfessor=requireAdmin){
  const router=Router();
  router.get('/',async(_req,res)=>{
    const [faixas,graus]=await Promise.all([repo.list('FaixaGraduacao'),repo.list('GrauFaixa')]);
    res.json(faixas.sort((a,b)=>a.ordem-b.ordem||a.nome.localeCompare(b.nome,'pt-BR')).map(f=>({...f,graus:graus.filter(g=>g.faixaId===f.id).sort((a,b)=>a.numero-b.numero)})));
  });
  router.get('/categorias',async(_req,res)=>res.json((await repo.list('CategoriaGraduacao')).sort((a,b)=>a.ordem-b.ordem||a.nome.localeCompare(b.nome,'pt-BR'))));
  router.get('/graduandos',requireProfessor,async(_req,res)=>res.json(listarGraduandos(await contextoEvolucao(repo))));
  router.get('/pendencias',requireProfessor,async(_req,res)=>res.json(listarGraduandos(await contextoEvolucao(repo)).filter(row=>row.solicitacaoPendente||row.aptoGrau||row.aptoFaixa).map(({alunoId,nome,faixa,solicitacaoPendente})=>({alunoId,nome,faixa,solicitacaoPendente}))));
  router.get('/regras',requireAdmin,async(_req,res)=>res.json(await repo.list('RegraGraduacao')));
  router.use(requireAdmin);
  router.post('/categorias',async(req,res)=>{
    const input=categoriaSchema.parse(req.body),now=new Date().toISOString(),row={...input,ordem:0,id:randomUUID(),chave:chaveFaixa(input.nome),criadoEm:now,atualizadoEm:now};
    await repo.saveCatalogoGraduacao({tipo:'categoria',row,create:true});res.status(201).json(await repo.get('CategoriaGraduacao',row.id));
  });
  router.put('/categorias/:id',async(req,res)=>{
    const id=z.string().uuid().parse(req.params.id),input=categoriaSchema.parse(req.body),old=await repo.get('CategoriaGraduacao',id);
    if(!old)throw new HttpError(404,'Categoria não encontrada.');
    const row={...old,...input,chave:chaveFaixa(input.nome),atualizadoEm:new Date().toISOString()};
    await repo.saveCatalogoGraduacao({tipo:'categoria',row,create:false});res.json(await repo.get('CategoriaGraduacao',row.id));
  });
  router.delete('/categorias/:id',async(req,res)=>{await repo.saveCatalogoGraduacao({tipo:'excluir',tabela:'CategoriaGraduacao',id:z.string().uuid().parse(req.params.id)});res.status(204).end();});
  router.put('/faixas/:id/regra',async(req,res)=>res.json(await repo.saveRegraGraduacao(z.string().uuid().parse(req.params.id),req.body,new Date().toISOString())));
  router.delete('/regras/:id',async(req,res)=>{await repo.saveCatalogoGraduacao({tipo:'excluir',tabela:'RegraGraduacao',id:z.string().uuid().parse(req.params.id)});res.status(204).end();});
  router.post('/faixas',async(req,res)=>{
    const input=faixaSchema.parse(req.body),now=new Date().toISOString(),row={...input,ordem:0,categoriaId:input.categoriaId??null,limiteGraus:input.limiteGraus===undefined?4:input.limiteGraus,referenciaVisual:null,id:randomUUID(),chave:chaveFaixa(input.nome),criadoEm:now,atualizadoEm:now};
    await repo.saveCatalogoGraduacao({tipo:'faixa',row,create:true});res.status(201).json(await repo.get('FaixaGraduacao',row.id));
  });
  router.put('/faixas/:id',async(req,res)=>{
    const id=z.string().uuid().parse(req.params.id),input=faixaSchema.parse(req.body),old=await repo.get('FaixaGraduacao',id);
    if(!old)throw new HttpError(404,'Faixa não encontrada.');
    const row={...old,...input,chave:chaveFaixa(input.nome),atualizadoEm:new Date().toISOString()};
    await repo.saveCatalogoGraduacao({tipo:'faixa',row,create:false});res.json(await repo.get('FaixaGraduacao',row.id));
  });
  router.delete('/faixas/:id',async(req,res)=>{await repo.saveCatalogoGraduacao({tipo:'excluir',tabela:'FaixaGraduacao',id:z.string().uuid().parse(req.params.id)});res.status(204).end();});
  router.post('/faixas/:id/graus',async(req,res)=>{
    const input=grauSchema.parse(req.body),now=new Date().toISOString(),row={...input,id:randomUUID(),faixaId:z.string().uuid().parse(req.params.id),criadoEm:now,atualizadoEm:now};
    await repo.saveCatalogoGraduacao({tipo:'grau',row,create:true});res.status(201).json(row);
  });
  router.put('/graus/:id',async(req,res)=>{
    const old=await repo.get('GrauFaixa',z.string().uuid().parse(req.params.id));if(!old)throw new HttpError(404,'Grau não encontrado.');
    const row={...old,...grauSchema.parse(req.body),atualizadoEm:new Date().toISOString()};await repo.saveCatalogoGraduacao({tipo:'grau',row,create:false});res.json(row);
  });
  router.delete('/graus/:id',async(req,res)=>{await repo.saveCatalogoGraduacao({tipo:'excluir',tabela:'GrauFaixa',id:z.string().uuid().parse(req.params.id)});res.status(204).end();});
  return router;
}
