import {Field} from '../components';
import {today} from '../lib';
import {valorReaisEmCentavos} from '../valor-reais';
import {ValorReaisInput} from './ValorReaisInput';

export type PrimeiraMensalidadeRascunho = {ativa:boolean; valor:string; dataVencimento:string};

export function iniciarPrimeiraMensalidade(): PrimeiraMensalidadeRascunho {
  const data = new Date(today()+'T12:00:00Z');
  data.setUTCDate(data.getUTCDate()+7);
  return {ativa:false,valor:'',dataVencimento:data.toISOString().slice(0,10)};
}

export function lerPrimeiraMensalidade(rascunho: PrimeiraMensalidadeRascunho) {
  if (!rascunho.ativa) return undefined;
  return {valorCentavos:valorReaisEmCentavos(rascunho.valor),dataVencimento:rascunho.dataVencimento};
}

export function PrimeiraMensalidade({valor,onChange}: {valor:PrimeiraMensalidadeRascunho;onChange:(valor:PrimeiraMensalidadeRascunho)=>void}) {
  return <fieldset className="student-access">
    <label className="checkbox-label"><input type="checkbox" checked={valor.ativa} onChange={e=>onChange({...valor,ativa:e.target.checked})}/>Gerar primeira mensalidade</label>
    {valor.ativa && <div className="form-grid">
      <Field label="Valor (R$)"><ValorReaisInput value={valor.valor} onChange={novo=>onChange({...valor,valor:novo})}/></Field>
      <Field label="Primeiro vencimento"><input type="date" required min={today()} value={valor.dataVencimento} onChange={e=>onChange({...valor,dataVencimento:e.target.value})}/></Field>
    </div>}
  </fieldset>;
}
