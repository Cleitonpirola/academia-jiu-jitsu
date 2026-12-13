import { randomUUID } from 'node:crypto';
import type { VideoTecnica } from '@tatame/shared';
import { destinatariosEquipe, planejarEnvioEquipe, type ContextoEquipe } from '../comunicados/equipe.js';
import type { Repository } from '../../repository.js';
import { today } from '../../domain.js';

// Sob demanda: a primeira consulta autenticada elegível processa publicações agendadas.
export function atualizarComunicadosTecnicas(repo: Repository) {
  return repo.processarComunicadosTecnicas(today(), new Date().toISOString());
}

export function planejarAvisoTecnica(ctx: ContextoEquipe, video: VideoTecnica, autorId: string, timestamp: string) {
  if (!destinatariosEquipe(ctx).destinatarios.length) return null;
  return planejarEnvioEquipe(ctx, {
    id: randomUUID(),
    tipo: 'aviso',
    titulo: `Nova técnica: ${video.titulo}`.slice(0, 120),
    mensagem: `A técnica “${video.titulo}” já está disponível em Técnicas da semana. Abra a biblioteca para conferir os detalhes e as condições de acesso.`,
  }, autorId, timestamp);
}
