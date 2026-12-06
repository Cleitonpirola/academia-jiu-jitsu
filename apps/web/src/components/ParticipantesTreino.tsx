import { ChevronDown, Users } from 'lucide-react';
import type { ParticipanteTreino } from '@tatame/shared';
import { AvatarFoto } from './FotoPerfil';

export function ParticipantesTreino({ participantes }: { participantes?: ParticipanteTreino[] }) {
  return <details className="participantes-treino">
    <summary><Users size={17} aria-hidden="true"/><span>Confirmados{participantes ? ` · ${participantes.length}` : ''}</span><ChevronDown size={17} aria-hidden="true"/></summary>
    <div>
      {participantes ? participantes.length ? <ul aria-label="Pessoas confirmadas neste treino">{participantes.map(({nome,fotoUrl},index)=><li key={fotoUrl ?? `${nome}-${index}`}><AvatarFoto nome={nome} src={fotoUrl}/><span>{nome}</span></li>)}</ul> : <p>Ninguém confirmou participação neste treino ainda.</p> : <p>A lista ainda não está disponível. Atualize sua área para consultar.</p>}
      <p className="helper">Check-in indica intenção de participar. A presença é confirmada pelo professor na chamada.</p>
    </div>
  </details>;
}
