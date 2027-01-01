import { faixaPadrao } from '@tatame/shared';

// Atlas originais fornecidos pela equipe, sem alterar as graduações cadastradas.
const infantis = {
  Cinza: { arquivo:'cinza', y:144, passoY:382, alturaRecorte:232 },
  Amarela: { arquivo:'amarela', y:136, passoY:374, alturaRecorte:268 },
  Laranja: { arquivo:'laranja', y:192, passoY:338, alturaRecorte:228 },
  Verde: { arquivo:'verde', y:128, passoY:380, alturaRecorte:270 },
} as const;
const adultas = { Branca:'branca', Azul:'azul', Roxa:'roxa', Marrom:'marrom' } as const;

export function imagemDaFaixa(nome:string, grau?:number|null, referenciaVisual?:string|null) {
  const padrao = faixaPadrao(referenciaVisual ?? nome) ?? faixaPadrao(nome);
  const base = padrao && ('base' in padrao ? padrao.base : padrao.nome);
  if (!base) return null;
  // Sem grau informado, mostra apenas a faixa; o rótulo não presume um grau cadastrado.
  const numero = grau ?? 0;
  if (!Number.isInteger(numero) || numero < 0) return null;
  const url = (arquivo:string) => `${import.meta.env?.BASE_URL ?? '/'}graduacao/faixas/${arquivo}.jpeg`;
  if (base === 'Preta') {
    if (numero > 6) return null;
    return { url:url('preta'), largura:1664, altura:2496,
      x:278, y:144 + numero*332, larguraRecorte:1110, alturaRecorte:280 };
  }
  if (numero > 4) return null;
  if (base in adultas) return {
    url:url(adultas[base as keyof typeof adultas]), largura:1790, altura:2240,
    x:298, y:158 + numero*406, larguraRecorte:1196, alturaRecorte:300,
  };
  const [cor, detalhe] = base.split(' e ');
  const atlas = infantis[cor as keyof typeof infantis];
  if (!atlas) return null;
  const linha = detalhe === 'Branca' ? 0 : detalhe === 'Preta' ? 2 : 1;
  return { url:url(atlas.arquivo), largura:2986, altura:1280,
    x:88 + numero*571, y:atlas.y + linha*atlas.passoY,
    larguraRecorte:530, alturaRecorte:atlas.alturaRecorte };
}
