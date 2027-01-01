import type {RequestHandler} from 'express';
import {lerPermissoesInstrutor} from '@tatame/shared';
import type {Repository} from '../../repository.js';
import {usuarioAtual} from '../auth/routes.js';
import {HttpError} from '../../http-error.js';

/** Acesso de instrutor é fechado por padrão; regras administrativas continuam valendo depois. */
export function restringirInstrutor(repo:Repository):RequestHandler {
  return async(req,res,next)=>{
    const usuario=usuarioAtual(res);
    if(usuario?.perfil!=='professor'||usuario.funcaoDocente!=='instrutor')return next();
    const permissoes=lerPermissoesInstrutor(usuario.permissoesInstrutor);
    const caminho=req.path.replace(/\/+$/,'').toLowerCase();
    const leitura=['GET','HEAD'].includes(req.method);
    if(caminho.startsWith('/auth/')&&!caminho.startsWith('/auth/alunos/'))return next();
    if(permissoes.alunos&&/^\/auth\/alunos\/[0-9a-f-]{36}\/convite$/i.test(caminho))return next();
    if(/^\/portal(?:\/|$)/i.test(caminho)||/^\/perfil\/foto$/i.test(caminho))return next();
    if(leitura&&(/^\/graduacoes(?:\/categorias)?$/i.test(caminho)||/^\/equipe\/(?:ranking|alunos\/[0-9a-f-]{36}\/foto)$/i.test(caminho)))return next();
    if(/^\/equipe\/aniversariantes(?:\/ciencia)?$/i.test(caminho)&&req.query.periodo!=='semana')return next();
    if(leitura&&/^\/aulas(?:\/[0-9a-f-]{36}|\/alunos-chamada)?$/i.test(caminho))return next();
    if(/^\/aulas\/[0-9a-f-]{36}\/chamada(?:\/[0-9a-f-]{36})?$/i.test(caminho)&&['POST','PUT','DELETE'].includes(req.method))return next();
    if(permissoes.treinos&&/^\/(?:aulas|turmas)(?:\/|$)/i.test(caminho))return next();
    if(permissoes.graduacoes&&(/^\/graduacoes\/(?:graduandos|pendencias)$/i.test(caminho)||/^\/alunos\/[0-9a-f-]{36}\/graduacao$/i.test(caminho)))return next();
    if(permissoes.alunos&&/^\/alunos(?:\/[0-9a-f-]{36}(?:\/familia(?:\/(?:convidar|transferir))?)?)?$/i.test(caminho)) {
      // A liberação cadastral não concede, por si só, alteração da graduação existente.
      if(req.method==='PUT'&&!permissoes.graduacoes) {
        const id=caminho.split('/')[2],aluno=id?await repo.get('Aluno',id):null;
        if(aluno&&['faixa','faixaId','grauId'].some(campo=>campo in (req.body??{})&&req.body[campo]!==aluno[campo as 'faixa'|'faixaId'|'grauId']))throw new HttpError(403,'Alterar graduação não está liberado para este instrutor.');
      }
      return next();
    }
    throw new HttpError(403,'Este acesso não está liberado para o instrutor.');
  };
}
