import type { ProgressoGraduacao } from '@tatame/shared';

type DadosHistorico=Pick<ProgressoGraduacao,'faixa'|'grauAtual'|'historico'> & Partial<Pick<ProgressoGraduacao,'estado'|'historicoFaixas'>>;
export interface MarcoGraduacao {id:string;tipo:'inicio'|'grau'|'faixa';faixa:string;grau:number|null;data:string}
const diaEvento=(value:string)=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value));

export function historicoGraduacao(data:DadosHistorico):MarcoGraduacao[] {
  // Ajustes cadastrais não são concessões. A data de gravação não é a data do grau.
  const marcos:MarcoGraduacao[]=data.historico.filter(e=>e.tipo==='grau'||e.tipo==='faixa')
    .sort((a,b)=>b.criadoEm.localeCompare(a.criadoEm)||b.id.localeCompare(a.id))
    .map(e=>({id:e.id,tipo:e.tipo as 'grau'|'faixa',faixa:e.faixaNova,grau:e.grauNovo,data:diaEvento(e.criadoEm)}));
  const iniciar=(faixa:string,inicio:string|null|undefined,id:string)=>{
    if(!inicio||marcos.some(m=>m.faixa===faixa&&m.data===inicio&&(m.tipo==='inicio'||m.tipo==='faixa')))return;
    marcos.push({id,tipo:'inicio',faixa,grau:null,data:inicio});
  };
  // O primeiro período conhecido permite mostrar o começo da trajetória sem expor ajustes.
  const anterior=[...(data.historicoFaixas??[])].filter(r=>r.dataInicio).sort((a,b)=>a.registradoEm.localeCompare(b.registradoEm))[0];
  if(anterior)iniciar(anterior.faixa,anterior.dataInicio,'inicio-anterior');
  iniciar(data.faixa,data.estado?.dataInicioFaixa,'inicio-atual');
  return marcos.sort((a,b)=>b.data.localeCompare(a.data)||(Number(a.tipo==='inicio')-Number(b.tipo==='inicio')));
}
