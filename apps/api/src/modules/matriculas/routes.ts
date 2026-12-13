import { Router } from 'express';
import { z } from 'zod';
import type { Repository } from '../../repository.js';
import { today } from '../../domain.js';

export function matriculasRouter(repo: Repository) {
  const router = Router();
  router.get('/relatorio', async (req, res) => {
    const hoje = today();
    const { ano } = z.object({ ano: z.coerce.number().int().min(1900).max(9999).default(Number(hoje.slice(0, 4))) }).strict().parse(req.query);
    res.json(await repo.resumoMatriculas(ano, hoje));
  });
  return router;
}
