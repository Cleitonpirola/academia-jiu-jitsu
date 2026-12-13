import assert from 'node:assert/strict';
import {it} from 'node:test';
import {formatarValorReais, valorReaisEditavel, valorReaisEmCentavos} from './valor-reais';

it('usa vírgula na edição de valores e converte sem arredondar o valor digitado', () => {
  assert.equal(formatarValorReais(30001),'300,01');
  assert.equal(valorReaisEmCentavos('300,01'),30001);
  assert.equal(valorReaisEmCentavos('300,1'),30010);
  assert.equal(valorReaisEmCentavos('300'),30000);
  assert.ok(valorReaisEditavel.test('300,'));
  for (const valor of ['300.00','+300','-300','1e2','1,2,3','1,234','1 200']) {
    assert.equal(valorReaisEditavel.test(valor),false);
    assert.throws(()=>valorReaisEmCentavos(valor));
  }
  assert.throws(()=>valorReaisEmCentavos(''));
  assert.throws(()=>valorReaisEmCentavos('0'));
  assert.equal(valorReaisEmCentavos('0,00',0),0);
});
