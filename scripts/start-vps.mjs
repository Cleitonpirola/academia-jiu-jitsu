import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function validarAmbienteVps(env) {
  let banco, origem;
  try { banco = new URL(env.DATABASE_URL); } catch { throw new Error('Configure DATABASE_URL com a conexão PostgreSQL antes de iniciar.'); }
  if (!['postgres:', 'postgresql:'].includes(banco.protocol) || !banco.hostname || !banco.username || !banco.pathname.slice(1)) {
    throw new Error('DATABASE_URL deve apontar para um banco PostgreSQL. SQLite não é permitido nesta publicação.');
  }
  try { origem = new URL(env.APP_ORIGIN); } catch { throw new Error('Configure APP_ORIGIN com a origem HTTPS do Tatame.'); }
  if (origem.protocol !== 'https:' || origem.origin !== env.APP_ORIGIN || origem.username || origem.password) {
    throw new Error('APP_ORIGIN deve ser uma origem HTTPS exata, sem caminho ou barra final.');
  }
  if (env.SEED_LOCAL !== 'false' || env.TATAME_ADMIN_LOCAL !== 'false' || env.NODE_ENV !== 'production') {
    throw new Error('A publicação exige NODE_ENV=production, SEED_LOCAL=false e TATAME_ADMIN_LOCAL=false.');
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { validarAmbienteVps(process.env); }
  catch (error) { console.error(error.message); process.exit(1); }
  const child = spawn(process.execPath, ['--import', 'tsx', 'apps/api/src/server.ts'], {stdio:'inherit',env:process.env,windowsHide:true});
  for (const signal of ['SIGINT','SIGTERM']) process.on(signal, () => child.kill(signal));
  child.once('error', () => { console.error('Não foi possível iniciar a API do Tatame.'); process.exit(1); });
  child.once('exit', code => process.exit(code ?? 0));
}
