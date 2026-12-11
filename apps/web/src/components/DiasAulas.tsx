import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState, type TouchEvent } from 'react';
import { Button, Field } from '../components';
import { today } from '../lib';
import { DATA_MINIMA_AULAS, DATA_MAXIMA_AULAS, dataAulasPermitida, deslocarDia, inicioDiasAulas, moverDiasAulas } from '../dias-aulas';
export { deslocarDia } from '../dias-aulas';

export function DiasAulas({ dia, onChange, diasComAula = [] }: { dia: string; onChange: (dia: string) => void; diasComAula?: string[] }) {
  const atual = dia || today();
  const inicio = inicioDiasAulas(atual);
  const [direcao,setDirecao] = useState<-1|0|1>(0);
  const toque = useRef<{x:number;y:number}|null>(null);
  const selecionar = (valor:string) => {
    if (!dataAulasPermitida(valor)) return;
    setDirecao(0);onChange(valor);
  };
  const mover = (sentido:-1|1) => {
    const proximo = moverDiasAulas(atual,sentido);
    if (!proximo) return;
    setDirecao(sentido);onChange(proximo.dia);
  };
  const terminarToque = (event:TouchEvent<HTMLDivElement>) => {
    const inicial=toque.current;toque.current=null;
    const final=event.changedTouches[0];
    if (!inicial||!final) return;
    const x=final.clientX-inicial.x,y=final.clientY-inicial.y;
    if (Math.abs(x)<40||Math.abs(x)<=Math.abs(y)) return;
    event.preventDefault();mover(x<0?1:-1);
  };
  const marcados = new Set(diasComAula);


  return (
    <div className="dias-aulas">
      <div className="dias-cabecalho">
        <Field label="Dia das aulas">
          <input
            aria-label="Dia das aulas"
            type="date"
            min={DATA_MINIMA_AULAS}
            max={DATA_MAXIMA_AULAS}
            value={dia}
            onChange={e => {
              selecionar(e.target.value);
            }}
          />
        </Field>
        <Button variant="ghost" onClick={() => selecionar(today())}>Hoje</Button>
      </div>
      <div className="dias-faixa" role="group" aria-label="Carrossel de dias das aulas">
        <button type="button" aria-label="Dia anterior" disabled={atual<=DATA_MINIMA_AULAS} onClick={() => mover(-1)}>
          <ChevronLeft size={19} />
        </button>
        <div className="dias-viewport"><div key={inicio} className="dias-carrossel" data-direcao={direcao}
          onTouchStart={event => {const ponto=event.touches[0];toque.current=event.touches.length===1&&ponto?{x:ponto.clientX,y:ponto.clientY}:null;}}
          onTouchEnd={terminarToque} onTouchCancel={() => {toque.current=null;}}>
        {[0, 1, 2, 3, 4, 5, 6].map(indice => {
          const valor = deslocarDia(inicio, indice);
          const data = new Date(valor + 'T12:00:00Z');
          const selecionado = dia === valor;
          return (
            <button
              key={valor}
              type="button"
              className={selecionado ? 'selected' : ''}
              aria-pressed={selecionado}
              aria-label={data.toLocaleDateString('pt-BR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })}
              disabled={!dataAulasPermitida(valor)}
              onClick={() => selecionar(valor)}
            >
              <small>{data.toLocaleDateString('pt-BR', { timeZone: 'UTC', weekday: 'short' }).replace('.', '')}</small>
              <strong>{data.getUTCDate()}</strong>
              <i className={marcados.has(valor) ? 'tem-aula' : ''} />
            </button>
          );
        })}
        </div></div>
        <button type="button" aria-label="Próximo dia" disabled={atual>=DATA_MAXIMA_AULAS} onClick={() => mover(1)}>
          <ChevronRight size={19} />
        </button>
      </div>
    </div>
  );
}
