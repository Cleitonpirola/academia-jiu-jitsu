import assert from 'node:assert/strict';
import { it } from 'node:test';
import { FAIXAS_CATEGORIA, FAIXAS_PADRAO } from '@tatame/shared';
import { imagemDaFaixa } from './imagens-faixas';

it('seleciona 87 peças distintas de faixa/grau dentro dos nove atlas fornecidos', () => {
  const pecas = new Set<string>();
  for (const {nome} of FAIXAS_PADRAO.slice(0,17)) {
    for (let grau=0; grau <= (nome === 'Preta' ? 6 : 4); grau++) {
      const arte = imagemDaFaixa(nome,grau);
      assert.ok(arte,`${nome}, ${grau}`);
      assert.ok(arte.x>=0 && arte.x+arte.larguraRecorte<=arte.largura);
      assert.ok(arte.y>=0 && arte.y+arte.alturaRecorte<=arte.altura);
      pecas.add(`${arte.url}:${arte.x}:${arte.y}`);
    }
  }
  assert.equal(pecas.size,87);
});

it('sincroniza as categorias e referências visuais com a mesma graduação', () => {
  for (const {nome,base} of FAIXAS_CATEGORIA) {
    for(let grau=0;grau<=4;grau++) assert.deepEqual(imagemDaFaixa(nome,grau),imagemDaFaixa(base,grau));
  }
  assert.deepEqual(imagemDaFaixa('Faixa renomeada',3,'Adulto Faixa Azul'),imagemDaFaixa('Azul',3));
  assert.notDeepEqual(imagemDaFaixa('Azul',1),imagemDaFaixa('Azul',2));
  assert.notDeepEqual(imagemDaFaixa('Azul',2),imagemDaFaixa('Roxa',2));
  assert.notDeepEqual(imagemDaFaixa('Cinza',2),imagemDaFaixa('Cinza e Preta',2));
  assert.deepEqual(imagemDaFaixa('Branca'),imagemDaFaixa('Branca',0));
});

it('preserva a representação alternativa quando falta arte ou o grau é inválido', () => {
  for (const nome of ['Vermelha','Vermelha e Branca','Vermelha e Preta','Faixa personalizada']) assert.equal(imagemDaFaixa(nome,0),null);
  for(const grau of [-1,1.5,NaN,Infinity,5]) assert.equal(imagemDaFaixa('Azul',grau),null);
  assert.equal(imagemDaFaixa('Preta',7),null);
  assert.ok(imagemDaFaixa('Preta',6));
});
