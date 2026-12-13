import {valorReaisEditavel} from '../valor-reais';

export function ValorReaisInput({value, onChange, required = true}: {value: string; onChange: (value: string) => void; required?: boolean}) {
  return <input type="text" inputMode="decimal" autoComplete="off" required={required}
    pattern="[0-9]+(,[0-9]{1,2})?" placeholder="0,00" maxLength={11} value={value}
    onChange={event => {
      const novoValor = event.currentTarget.value;
      if (valorReaisEditavel.test(novoValor)) onChange(novoValor);
    }}/>;
}
