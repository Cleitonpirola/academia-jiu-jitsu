import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Button, Field, Modal } from '../components';
import { today } from '../lib';
import { DATA_MINIMA_AULAS, DATA_MAXIMA_AULAS, DIAS_VISIVEIS, dataAulasPermitida, calendarioDoMes, deslocarDia, inicioAposSelecao, inicioDiasAulas, moverDiasAulas } from '../dias-aulas';
export { deslocarDia } from '../dias-aulas';

const margemDeslize = 3;
const movimentoReduzido = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const posicaoDoTrilho = (faixa: HTMLDivElement) => Number.parseFloat(getComputedStyle(faixa).translate) || 0;

function passoDoTrilho(faixa: HTMLDivElement) {
  const [primeiro, segundo] = faixa.children;
  return segundo.getBoundingClientRect().left - primeiro.getBoundingClientRect().left;
}

type Arraste = { id: number; x: number; y: number; origem: number; passo: number; ativo: boolean };

export function DiasAulas({ dia, onChange, diasComAula = [], dataEmDestaque = false, titulo }: { dia: string; onChange: (dia: string) => void; diasComAula?: string[]; dataEmDestaque?: boolean; titulo?:ReactNode }) {
  const hoje = today();
  const [calendarioAberto,setCalendarioAberto]=useState(false);
  const [mesCalendario,setMesCalendario]=useState((dia||hoje).slice(0,7));
  const [anoDigitado,setAnoDigitado]=useState<string|null>(null);
  const [diaCalendario,setDiaCalendario]=useState(dia||hoje);
  const abrirCalendario=()=>{setAnoDigitado(null);setMesCalendario((dia||hoje).slice(0,7));setDiaCalendario(dia||hoje);setCalendarioAberto(true);};
  const mudarMes=(delta:number)=>{const data=new Date(mesCalendario+'-01T12:00:00Z');data.setUTCMonth(data.getUTCMonth()+delta);const valor=data.toISOString().slice(0,7);if(valor>=DATA_MINIMA_AULAS.slice(0,7)&&valor<=DATA_MAXIMA_AULAS.slice(0,7))setMesCalendario(valor);};
  const atual = dia || hoje;
  const [inicioJanela, setInicioJanela] = useState(() => inicioDiasAulas(atual));
  const inicio = inicioAposSelecao(inicioJanela, atual);
  const inicioAnterior = useRef(inicio);
  const trilho = useRef<HTMLDivElement>(null);
  const deslize = useRef<Animation | null>(null);
  const arraste = useRef<Arraste | null>(null);
  const arrastou = useRef(false);

  function acomodar(faixa: HTMLDivElement, origem: number) {
    deslize.current?.cancel();
    faixa.style.removeProperty('translate');
    if (Math.abs(origem) < 1 || movimentoReduzido()) return;
    deslize.current = faixa.animate([{ translate: `${origem}px` }, { translate: '0px' }], { duration: 200, easing: 'ease-out' });
  }

  useLayoutEffect(() => {
    const anterior = inicioAnterior.current;
    inicioAnterior.current = inicio;
    const faixa = trilho.current;
    if (!faixa || anterior === inicio) return;

    const deslocamento = (Date.parse(inicio) - Date.parse(anterior)) / 86_400_000;
    const passo = passoDoTrilho(faixa);
    const limite = passo * margemDeslize;
    // Compensa a troca de datas a partir da posição do dedo ou da animação anterior.
    const origem = Math.max(-limite, Math.min(limite, deslocamento * passo + posicaoDoTrilho(faixa)));
    acomodar(faixa, Math.abs(deslocamento) > margemDeslize ? 0 : origem);
  }, [inicio]);

  const selecionar = (valor:string) => {
    if (!dataAulasPermitida(valor)) return;
    setInicioJanela(inicioAposSelecao(inicio, valor));
    onChange(valor);
  };
  const mover = (sentido:-1|1) => {
    const proximo = moverDiasAulas(atual, sentido, inicio);
    if (!proximo) return false;
    setInicioJanela(proximo.inicio);
    onChange(proximo.dia);
    return proximo.inicio !== inicio;
  };

  const iniciarArraste = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    arrastou.current = false;
    arraste.current = {id: event.pointerId, x: event.clientX, y: event.clientY, origem: 0, passo: 0, ativo: false};
  };

  const acompanharArraste = (event: PointerEvent<HTMLDivElement>) => {
    const inicial = arraste.current;
    if (!inicial || inicial.id !== event.pointerId || (event.buttons & 1) === 0) return;
    const faixa = event.currentTarget;
    const x = event.clientX - inicial.x;
    const y = event.clientY - inicial.y;
    if (!inicial.ativo) {
      if (Math.abs(y) > 8 && Math.abs(y) >= Math.abs(x)) {
        arraste.current = null;
        return;
      }
      if (Math.abs(x) < 8) return;
      inicial.ativo = true;
      arrastou.current = true;
      inicial.origem = posicaoDoTrilho(faixa);
      inicial.passo = passoDoTrilho(faixa);
      faixa.setPointerCapture(event.pointerId);
      deslize.current?.cancel();
    }
    if (movimentoReduzido()) return;
    const delta = Math.max(-inicial.passo, Math.min(inicial.passo, x));
    const limite = inicial.passo * margemDeslize;
    const posicao = Math.max(-limite, Math.min(limite, inicial.origem + delta));
    faixa.style.translate = `${posicao}px`;
  };

  const terminarArraste = (event: PointerEvent<HTMLDivElement>) => {
    const inicial = arraste.current;
    if (!inicial || inicial.id !== event.pointerId) return;
    arraste.current = null;
    if (!inicial.ativo) return;
    const faixa = event.currentTarget;
    const x = event.clientX - inicial.x;
    const navegou = event.type === 'pointerup' && Math.abs(x) >= Math.min(40, inicial.passo / 2) && mover(x < 0 ? 1 : -1);
    if (!navegou) acomodar(faixa, posicaoDoTrilho(faixa));
  };
  const marcados = new Set(diasComAula);
  const dias = Array.from({ length: DIAS_VISIVEIS + 2 * margemDeslize }, (_, indice) => deslocarDia(inicio, indice - margemDeslize));
  const mesAno = new Intl.DateTimeFormat('pt-BR', {timeZone:'UTC',month:'short',year:'numeric'})
    .formatToParts(new Date(atual+'T12:00:00Z')).filter(parte=>parte.type==='month'||parte.type==='year')
    .map(parte=>parte.value.replace('.', '')).join(' ');
  const seletor = <input
    aria-label="Dia das aulas"
    type="date"
    min={DATA_MINIMA_AULAS}
    max={DATA_MAXIMA_AULAS}
    value={dia}
    onChange={event => selecionar(event.target.value)}
  />;

  return (
    <div className="dias-aulas">
      {calendarioAberto&&<Modal title="Escolha o dia" onClose={()=>setCalendarioAberto(false)} className="modal-calendario-aulas">
        <div className="calendario-mes"><Button variant="ghost" aria-label="Mês anterior" disabled={mesCalendario<=DATA_MINIMA_AULAS.slice(0,7)} onClick={()=>mudarMes(-1)}><ChevronLeft size={18}/></Button>
          <div><select aria-label="Mês do calendário" value={mesCalendario.slice(5)} onChange={e=>setMesCalendario(mesCalendario.slice(0,4)+'-'+e.target.value)}>{Array.from({length:12},(_,i)=><option key={i} value={String(i+1).padStart(2,'0')}>{new Date(Date.UTC(2027,i,1)).toLocaleDateString('pt-BR',{timeZone:'UTC',month:'long'})}</option>)}</select>
          <input aria-label="Ano do calendário" type="number" min="1900" max="9999" value={anoDigitado??mesCalendario.slice(0,4)} onChange={e=>setAnoDigitado(e.target.value)} onBlur={()=>{const ano=Number(anoDigitado);if(Number.isInteger(ano)&&ano>=1900&&ano<=9999)setMesCalendario(String(ano)+mesCalendario.slice(4));setAnoDigitado(null);}}/></div>
          <Button variant="ghost" aria-label="Próximo mês" disabled={mesCalendario>=DATA_MAXIMA_AULAS.slice(0,7)} onClick={()=>mudarMes(1)}><ChevronRight size={18}/></Button></div>
        <div className="calendario-grade" role="group" aria-label="Dias do mês">{['D','S','T','Q','Q','S','S'].map((letra,i)=><span className="calendario-semana" key={'s'+i} aria-hidden="true">{letra}</span>)}
          {calendarioDoMes(mesCalendario).map((valor,i)=>valor?<button key={valor} type="button" className={valor===diaCalendario?'selected':''} aria-pressed={valor===diaCalendario} aria-label={new Date(valor+'T12:00:00Z').toLocaleDateString('pt-BR',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'})} disabled={!dataAulasPermitida(valor)} onClick={()=>setDiaCalendario(valor)}>{Number(valor.slice(8))}</button>:<span key={'v'+i}/>)}</div>
        <div className="form-actions"><Button variant="ghost" onClick={()=>setCalendarioAberto(false)}>Cancelar</Button><Button onClick={()=>{selecionar(diaCalendario);setCalendarioAberto(false);}}>OK</Button></div>
      </Modal>}
      {dataEmDestaque ? <div className="dias-cabecalho dias-cabecalho-compacto">{titulo}
        <button type="button" className="dias-data-destaque" aria-label="Escolher data das aulas" aria-haspopup="dialog" onClick={abrirCalendario}>
          <CalendarDays size={19} aria-hidden="true"/>
          <strong>{mesAno}</strong>
          <ChevronDown size={14} aria-hidden="true"/>
        </button>
        {atual !== hoje && <Button variant="ghost" onClick={() => selecionar(hoje)}>Hoje</Button>}
      </div> : <div className="dias-cabecalho">
        <Field label="Dia das aulas">{seletor}</Field>
        <Button variant="ghost" onClick={() => selecionar(hoje)}>Hoje</Button>
      </div>}
      <div className="dias-faixa" role="group" aria-label="Carrossel de dias das aulas">
        <button type="button" aria-label="Dia anterior" disabled={atual<=DATA_MINIMA_AULAS} onClick={() => mover(-1)}>
          <ChevronLeft size={19} />
        </button>
        <div className="dias-viewport"><div ref={trilho} className="dias-carrossel"
          onPointerDown={iniciarArraste} onPointerMove={acompanharArraste}
          onPointerUp={terminarArraste} onPointerCancel={terminarArraste}
          onLostPointerCapture={event => {
            if (event.target === event.currentTarget) terminarArraste(event);
          }}
          onClickCapture={event => {
            if (!arrastou.current || event.detail === 0) return;
            event.preventDefault();
            event.stopPropagation();
          }}>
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
