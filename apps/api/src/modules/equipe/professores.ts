import {Router} from 'express';
import {z} from 'zod';
import type {Repository} from '../../repository.js';
import type {Usuario} from '../auth/models.js';
import {funcaoDocenteFaixa,lerPermissoesInstrutor,type ProfessorView} from '@tatame/shared';
import {HttpError} from '../../http-error.js';

export function professoresRouter(repo:Repository){
  const router=Router();
  const view=async(u:Usuario):Promise<ProfessorView>=>{
    const aluno=u.alunoId?await repo.get('Aluno',u.alunoId):null;
    const funcao=aluno?funcaoDocenteFaixa(aluno,await repo.list('FaixaGraduacao'))??'instrutor':'professor';
    return {id:u.id,nome:u.nome,email:u.email,alunoId:u.alunoId,ativo:!u.desativadoEm,acessoAtivado:Boolean(u.senhaHash),funcao,...(funcao==='instrutor'?{permissoesInstrutor:lerPermissoesInstrutor(u.permissoesInstrutor)}:{})};
  };
  const acesso=async(id:unknown)=>{
    const aluno=await repo.get('Aluno',z.string().uuid().parse(id));
    if(!aluno)throw new HttpError(404,'Aluno não encontrado.');
    const usuario=(await repo.list('Usuario')).find(u=>u.alunoId===aluno.id);
    const funcao=funcaoDocenteFaixa(aluno,await repo.list('FaixaGraduacao'));
    const disponivel=Boolean(funcao)&&aluno.situacao==='ativo'&&aluno.acessoPrincipal!=='responsavel'&&Boolean(usuario?.senhaHash)&&Boolean(usuario&&['aluno','professor'].includes(usuario.perfil));
    return {aluno,usuario,disponivel,funcao};
  };
  router.get('/',async(_req,res)=>res.json((await Promise.all((await repo.list('Usuario')).filter(u=>u.perfil==='professor').map(view))).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'))));
  router.get('/candidatos',async(_req,res)=>{
    const usuarios=await repo.list('Usuario'),faixas=await repo.list('FaixaGraduacao');
    res.json((await repo.list('Aluno')).filter(a=>funcaoDocenteFaixa(a,faixas)&&a.situacao==='ativo'&&a.acessoPrincipal!=='responsavel'&&usuarios.some(u=>u.alunoId===a.id&&u.perfil==='aluno'&&u.senhaHash)).map(a=>({id:a.id,nome:a.nome,funcao:funcaoDocenteFaixa(a,faixas)!})).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR')));
  });
  router.get('/alunos/:id',async(req,res)=>{
    const {usuario,disponivel,funcao}=await acesso(req.params.id);
    res.json({professor:usuario?.perfil==='professor'&&!usuario.desativadoEm,disponivel,funcao});
  });
  const liberar=async(id:unknown,professor:boolean)=>{
    const {usuario,disponivel,funcao}=await acesso(id);
    if(!usuario||!['aluno','professor'].includes(usuario.perfil))throw new HttpError(409,'Este aluno ainda não tem acesso próprio ativo.');
    if(professor&&!funcao)throw new HttpError(409,'A liberação exige faixa roxa, marrom ou preta.');
    if(professor&&!disponivel)throw new HttpError(409,'O aluno precisa estar ativo e já ter uma senha de acesso própria.');
    // Mudar somente a permissão. Login, senha, sessões, matrícula e autoria permanecem os mesmos.
    return repo.update('Usuario',usuario.id,{perfil:professor?'professor':'aluno',desativadoEm:null});
  };
  router.put('/alunos/:id',async(req,res)=>{
    const {professor}=z.object({professor:z.boolean()}).strict().parse(req.body);
    const u=await liberar(req.params.id,professor),{funcao,disponivel}=await acesso(req.params.id);res.json({professor:u.perfil==='professor',disponivel,funcao});
  });
  router.post('/',async(req,res)=>{
    const {alunoId}=z.object({alunoId:z.string().uuid()}).strict().parse(req.body);
    res.status(200).json(await view(await liberar(alunoId,true)));
  });
  router.put('/:id/permissoes',async(req,res)=>{
    const permissoes=z.object({alunos:z.boolean(),graduacoes:z.boolean(),treinos:z.boolean()}).strict().parse(req.body);
    const usuario=await repo.get('Usuario',z.string().uuid().parse(req.params.id));
    if(!usuario||usuario.perfil!=='professor'||(await view(usuario)).funcao!=='instrutor')throw new HttpError(404,'Instrutor não encontrado.');
    res.json(await view(await repo.update('Usuario',usuario.id,{permissoesInstrutor:JSON.stringify(permissoes)})));
  });
  router.patch('/:id/situacao',async(req,res)=>{
    const {ativo}=z.object({ativo:z.boolean()}).strict().parse(req.body);
    const u=await repo.get('Usuario',z.string().uuid().parse(req.params.id));
    if(!u||u.perfil!=='professor')throw new HttpError(404,'Professor não encontrado.');
    if(u.alunoId){res.json(await view(await liberar(u.alunoId,ativo)));return;}
    // Contas antigas sem matrícula mantêm sua desativação original.
    const atualizado=await repo.update('Usuario',u.id,{desativadoEm:ativo?null:new Date().toISOString(),...(!ativo?{conviteHash:null,conviteExpiraEm:null}:{})});
    for(const s of await repo.list('Sessao'))if(s.usuarioId===u.id)await repo.remove('Sessao',s.id);
    res.json(await view(atualizado));
  });
  return router;
}
