import {strict as assert} from 'node:assert';
import {mkdtemp, mkdir, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {it} from 'node:test';
import express from 'express';
import supertest from 'supertest';
import {servirFrontend} from './frontend.js';

it('serve a versão nova no mesmo endereço e não guarda o HTML no cache', async t => {
  const pasta = await mkdtemp(join(tmpdir(), '.tatame-frontend-'));
  t.after(() => rm(pasta, {recursive: true, force: true}));
  const app = express();
  servirFrontend(app, pasta);
  const client = supertest(app);
  const index = join(pasta, 'index.html');
  await writeFile(index, '<script src="/assets/index-anterior.js"></script>');

  const anterior = await client.get('/').expect(200).expect('Cache-Control', 'no-store');
  await mkdir(join(pasta, 'assets'));
  await writeFile(index, '<script src="/assets/index-novo.js"></script>');
  await writeFile(join(pasta, 'assets', 'index-novo.js'), 'void 0;');

  for (const rota of ['/', '/index.html', '/aluno']) {
    const nova = await client.get(rota).set('If-None-Match', anterior.headers.etag)
      .expect(200).expect('Cache-Control', 'no-store');
    assert.match(nova.text, /index-novo\.js/);
  }
  await client.get('/assets/index-novo.js').expect(200).expect('Content-Type', /javascript/);
});
