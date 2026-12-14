import { faixaPadrao } from '@tatame/shared';

// Ordem das peças no atlas, da esquerda para a direita e de cima para baixo.
const faixasDaArte = [
  'Branca', 'Cinza e Branca', 'Cinza', 'Cinza e Preta', 'Amarela e Branca',
  'Amarela', 'Amarela e Preta', 'Laranja e Branca', 'Laranja', 'Laranja e Preta',
  'Verde e Branca', 'Verde', 'Verde e Preta', 'Azul', 'Roxa',
  'Marrom', 'Preta', 'Vermelha e Preta', 'Vermelha e Branca', 'Vermelha',
] as const;

const colunas = 5;
const linhas = 4;
const larguraRecorte = 440;
const alturaRecorte = 505;
const reservas = new Set<string>(['Vermelha e Preta', 'Vermelha e Branca', 'Vermelha']);

export const atlasTrofeus = {
  url: `${import.meta.env?.BASE_URL ?? '/'}graduacao/trofeus-faixas-hd.webp`,
  largura: colunas * larguraRecorte, altura: linhas * alturaRecorte, larguraRecorte, alturaRecorte,
};

export function trofeuDaFaixa(nome: string, referenciaVisual?: string | null) {
  const padrao = faixaPadrao(referenciaVisual ?? nome) ?? faixaPadrao(nome);
  const base = padrao && ('base' in padrao ? padrao.base : padrao.nome);
  const posicao = faixasDaArte.findIndex(faixa => faixa === base);
  if (posicao < 0) return null;

  const linha = Math.floor(posicao / colunas);
  const coluna = posicao % colunas;
  const faixa = faixasDaArte[posicao];
  const [cor, listra] = faixa.toLocaleUpperCase('pt-BR').split(' E ');
  return {
    linhasPlaca: listra ? [`${cor} /`, listra] : [cor],
    reservado: reservas.has(faixa),
    x: coluna * larguraRecorte,
    y: linha * alturaRecorte,
    placaY: 416,
  };
}
