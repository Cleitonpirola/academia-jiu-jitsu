import { ChevronDown, Users } from 'lucide-react';

export function ParticipantesTreino({ nomes }: { nomes?: string[] }) {
  return <details className="participantes-treino">
    <summary><Users size={17} aria-hidden="true"/><span>Confirmados{nomes ? ` · ${nomes.length}` : ''}</span><ChevronDown size={17} aria-hidden="true"/></summary>
    <div>
      {nomes ? nomes.length ? <ul aria-label="Pessoas confirmadas neste treino">{nomes.map((nome,index)=><li key={`${nome}-${index}`}>{nome}</li>)}</ul> : <p>Ninguém confirmou participação neste treino ainda.</p> : <p>A lista ainda não está disponível. Atualize sua área para consultar.</p>}
      <p className="helper">Check-in indica intenção de participar. A presença é confirmada pelo professor na chamada.</p>
    </div>
  </details>;
}
