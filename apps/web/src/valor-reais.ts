export const valorReaisEditavel = /^[0-9]*(?:,[0-9]{0,2})?$/;

export function formatarValorReais(centavos: number) {
  return (centavos / 100).toFixed(2).replace('.', ',');
}

export function valorReaisEmCentavos(valor: string, minimo = 1, maximo = 100_000_000) {
  if (!/^[0-9]+(?:,[0-9]{1,2})?$/.test(valor)) throw new Error('Informe o valor em reais com até duas casas decimais, usando vírgula.');
  const [reais, centavos = ''] = valor.split(',');
  const total = Number(reais) * 100 + Number(centavos.padEnd(2, '0'));
  if (!Number.isSafeInteger(total) || total < minimo || total > maximo) {
    throw new Error(`Informe um valor entre R$ ${formatarValorReais(minimo)} e R$ ${formatarValorReais(maximo)}.`);
  }
  return total;
}
