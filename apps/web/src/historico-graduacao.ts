import type { ProgressoGraduacao } from '@tatame/shared';

export function historicoGraduacao(data:Pick<ProgressoGraduacao,'faixa'|'grauAtual'|'historico'>) {
  const registros = data.historico.filter(evento=>evento.tipo!=='solicitacao')
    .map(evento=>({id:evento.id,faixa:evento.faixaNova,grau:evento.grauNovo,
      tipo:evento.tipo as 'ajuste'|'grau'|'faixa',registradoEm:evento.criadoEm}))
    .sort((a,b)=>b.registradoEm.localeCompare(a.registradoEm)||b.id.localeCompare(a.id));
  const ultimo = registros[0];
  // Cadastros legados podem ter graduação sem evento. Não inventar data de recebimento.
  if (!ultimo || ultimo.faixa!==data.faixa || ultimo.grau!==data.grauAtual) {
    return [{id:'graduacao-atual',faixa:data.faixa,grau:data.grauAtual,
      tipo:'cadastro' as const,registradoEm:null},...registros];
  }
  return registros;
}
