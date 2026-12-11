import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLayoutEffect, useRef, useState, type TouchEvent } from 'react';
import { Button, Field } from '../components';
import { today } from '../lib';
import { DATA_MINIMA_AULAS, DATA_MAXIMA_AULAS, DIAS_VISIVEIS, dataAulasPermitida, deslocarDia, inicioAposSelecao, inicioDiasAulas, moverDiasAulas } from '../dias-aulas';
export { deslocarDia } from '../dias-aulas';

const margemDeslize = 3;

export function DiasAulas({ dia, onChange, diasComAula = [] }: { dia: string; onChange: (dia: string) => void; diasComAula?: string[] }) {
  const atual = dia || today();
  const [inicioJanela, setInicioJanela] = useState(() => inicioDiasAulas(atual));
  const inicio = inicioAposSelecao(inicioJanela, atual);
  const inicioAnterior = useRef(inicio);
  const trilho = useRef<HTMLDivElement>(null);
  const deslize = useRef<Animation | null>(null);
  const toque = useRef<{x:number;y:number}|null>(null);

  useLayoutEffect(() => {
    const anterior = inicioAnterior.current;
    inicioAnterior.current = inicio;
    const faixa = trilho.current;
    if (!faixa || anterior === inicio) return;

    const transicaoEmCurso = Number.parseFloat(getComputedStyle(faixa).translate) || 0;
    deslize.current?.cancel();
    const deslocamento = (Date.parse(inicio) - Date.parse(anterior)) / 86_400_000;
    if (Math.abs(deslocamento) > margemDeslize || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const [primeiro, segundo] = Array.from(faixa.children);
    const passo = segundo.getBoundingClientRect().left - primeiro.getBoundingClientRect().left;
    const limite = passo * margemDeslize;
    // Aproveita a posição atual se outra seta for acionada durante a animação.
    const origem = Math.max(-limite, Math.min(limite, deslocamento * passo + transicaoEmCurso));
    deslize.current = faixa.animate([{ translate: `${origem}px` }, { translate: '0px' }], { duration: 200, easing: 'ease-out' });
  }, [inicio]);

  const selecionar = (valor:string) => {
    if (!dataAulasPermitida(valor)) return;
    setInicioJanela(inicioAposSelecao(inicio, valor));
    onChange(valor);
  };
  const mover = (sentido:-1|1) => {
    const proximo = moverDiasAulas(atual, sentido, inicio);
    if (!proximo) return;
    setInicioJanela(proximo.inicio);
    onChange(proximo.dia);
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
  const dias = Array.from({ length: DIAS_VISIVEIS + 2 * margemDeslize }, (_, indice) => deslocarDia(inicio, indice - margemDeslize));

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
        <div className="dias-viewport"><div ref={trilho} className="dias-carrossel"
          onTouchStart={event => {const ponto=event.touches[0];toque.current=event.touches.length===1&&ponto?{x:ponto.clientX,y:ponto.clientY}:null;}}
          onTouchEnd={terminarToque} onTouchCancel={() => {toque.current=null;}}>
        {dias.map((valor, indice) => {
          const data = new Date(valor + 'T12:00:00Z');
          const visivel = indice >= margemDeslize && indice < margemDeslize + DIAS_VISIVEIS;
          const selecionado = visivel && dia === valor;
          return (
            <button
              key={valor}
              type="button"
              className={selecionado ? 'selected' : ''}
              inert={!visivel}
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
