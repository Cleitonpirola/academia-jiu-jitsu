import { it } from 'node:test';
import assert from 'node:assert/strict';
import { aparenciaFaixa, fundoFaixa, FAIXAS_CATEGORIA, FAIXAS_PADRAO } from '@tatame/shared';

it('aparência explícita independe do nome e aceita detalhe com cor personalizada', () => {
  const visual = {nome:'Faixa de teste',cor:'#123456',padraoVisual:'listra' as const,corDetalhe:'#ABCDEF'};
  assert.equal(aparenciaFaixa(visual).fundo,'linear-gradient(to bottom, #123456 0 35%, #ABCDEF 35% 65%, #123456 65% 100%)');
  assert.equal(aparenciaFaixa({...visual,nome:'Outro nome'}).fundo,aparenciaFaixa(visual).fundo);
  assert.equal(aparenciaFaixa({...visual,padraoVisual:'blocos'}).fundo,'repeating-linear-gradient(to right, #123456 0 25%, #ABCDEF 25% 50%)');
  assert.equal(aparenciaFaixa({...visual,nome:'Infantil Faixa Cinza / Branca',padraoVisual:'lisa'}).fundo,'#123456');
});

it('faixas anteriores conservam o padrão e a cor do detalhe, inclusive após renomeação', () => {
  for (const faixa of FAIXAS_CATEGORIA) {
    assert.equal(aparenciaFaixa({nome:'Renomeada',referenciaVisual:faixa.nome,cor:faixa.cor}).fundo,fundoFaixa(faixa.nome,faixa.cor));
  }
  const branca=aparenciaFaixa({nome:'Infantil Faixa Cinza / Branca',cor:'#92999F'});
  assert.equal(branca.padraoVisual,'listra');assert.equal(branca.corDetalhe,'#F3F4F6');
  assert.equal(aparenciaFaixa({nome:'Infantil Faixa Cinza / Preta'}).corDetalhe,'#252B31');
  assert.equal(aparenciaFaixa({nome:'Vermelha e Preta'}).padraoVisual,'blocos');
});


it('reconhece todas as combinações antigas com e, barra ou hífen', () => {
  for (const faixa of [...FAIXAS_PADRAO, ...FAIXAS_CATEGORIA]) {
    const variante = faixa.nome.replace(/ e | \/ /g, '–');
    const visual = aparenciaFaixa({nome:variante,cor:faixa.cor,referenciaVisual:'referência anterior desconhecida'});
    const esperado = faixa.padrao.startsWith('listra') ? 'listra' : faixa.padrao.startsWith('coral') ? 'blocos' : 'lisa';
    assert.equal(visual.padraoVisual, esperado, variante);
    if (esperado !== 'lisa') {
      const detalhe = faixa.padrao.endsWith('preta') ? '#252B31' : '#F3F4F6';
      assert.ok(visual.fundo?.includes(detalhe), variante);
    }
  }
});
