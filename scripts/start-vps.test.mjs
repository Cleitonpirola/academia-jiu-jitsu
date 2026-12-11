import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { validarAmbienteVps } from './start-vps.mjs';

const ambiente = () => ({DATABASE_URL:'postgresql://usuario:senha-ficticia@banco.invalid:5432/tatame',APP_ORIGIN:'https://tatame.example',NODE_ENV:'production',SEED_LOCAL:'false',TATAME_ADMIN_LOCAL:'false'});

test('VPS aceita PostgreSQL e HTTPS com login obrigatório e seed desativado', () => {
  assert.doesNotThrow(() => validarAmbienteVps(ambiente()));
  assert.doesNotThrow(() => validarAmbienteVps({...ambiente(),DATABASE_URL:'postgres://usuario@banco.invalid/tatame'}));
});
test('VPS recusa falta de banco externo e conexões incompatíveis sem recorrer ao SQLite', () => {
  for (const DATABASE_URL of ['', undefined, 'file:data/academia.sqlite', 'https://banco.invalid', 'postgresql:///tatame', 'postgresql://banco.invalid/tatame', 'postgresql://usuario@banco.invalid/']) {
    assert.throws(() => validarAmbienteVps({...ambiente(),DATABASE_URL}), /DATABASE_URL/);
  }
});
test('VPS exige origem HTTPS exata e não imprime valores ou credenciais inválidas', () => {
  for (const APP_ORIGIN of ['', 'http://tatame.example','https://tatame.example/','https://tatame.example/login','https://tatame.example?token=segredo','https://usuario:senha@tatame.example']) {
    assert.throws(() => validarAmbienteVps({...ambiente(),APP_ORIGIN}), error => error.message.includes('APP_ORIGIN') && !error.message.includes(APP_ORIGIN || 'segredo'));
  }
});
test('VPS impede ativar seed, administrador sem senha ou modo de desenvolvimento', () => {
  for (const alteracao of [{SEED_LOCAL:'true'},{TATAME_ADMIN_LOCAL:'true'},{NODE_ENV:'development'}]) {
    assert.throws(() => validarAmbienteVps({...ambiente(),...alteracao}), /publicação exige/);
  }
});
test('inicializador real encerra antes de abrir a API quando falta DATABASE_URL', () => {
  const result = spawnSync(process.execPath, ['scripts/start-vps.mjs'], {
    env:{...process.env,...ambiente(),DATABASE_URL:''}, encoding:'utf8',windowsHide:true,timeout:10000,
  });
  assert.equal(result.status,1);
  assert.match(result.stderr,/Configure DATABASE_URL/);
  assert.doesNotMatch(result.stdout,/API pronta|SQLite/);
  assert.doesNotMatch(result.stderr,/senha-ficticia/);
});
