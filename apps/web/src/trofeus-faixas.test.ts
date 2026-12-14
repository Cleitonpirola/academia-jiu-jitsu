import assert from 'node:assert/strict';
import { it } from 'node:test';
import { FAIXAS_CATEGORIA, FAIXAS_PADRAO } from '@tatame/shared';
import { atlasTrofeus, trofeuDaFaixa } from './trofeus-faixas';

it('mapeia todas as faixas para uma peça distinta, com as três faixas especiais em reserva', () => {
  const coordenadas = new Set<string>();
  const reservadas: string[] = [];
  for (const {nome} of FAIXAS_PADRAO) {
    const arte = trofeuDaFaixa(nome);
    assert.ok(arte, nome);
    assert.ok(arte.x >= 0 && arte.x + atlasTrofeus.larguraRecorte <= atlasTrofeus.largura);
    assert.ok(arte.y >= 0 && arte.y + atlasTrofeus.alturaRecorte <= atlasTrofeus.altura);
    coordenadas.add(`${arte.x},${arte.y}`);
    if (arte.reservado) reservadas.push(nome);
  }
  assert.equal(coordenadas.size, 20);
  assert.deepEqual(reservadas, ['Vermelha e Preta', 'Vermelha e Branca', 'Vermelha']);
});

it('usa a mesma peça nas faixas equivalentes do catálogo e mantém as legendas em português', () => {
  for (const {nome, base} of FAIXAS_CATEGORIA) assert.deepEqual(trofeuDaFaixa(nome), trofeuDaFaixa(base));
  assert.deepEqual(trofeuDaFaixa('Infantil Faixa Cinza / Branca')?.linhasPlaca, ['CINZA /', 'BRANCA']);
  assert.deepEqual(trofeuDaFaixa('Cinza e Preta')?.linhasPlaca, ['CINZA /', 'PRETA']);
  assert.deepEqual(trofeuDaFaixa('Verde e Preta')?.linhasPlaca, ['VERDE /', 'PRETA']);
  assert.deepEqual(trofeuDaFaixa('Faixa personalizada', 'Adulto Faixa Azul')?.linhasPlaca, ['AZUL']);
  assert.equal(trofeuDaFaixa('Faixa sem referência'), null);
});
