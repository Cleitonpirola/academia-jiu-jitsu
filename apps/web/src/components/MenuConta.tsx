import {useEffect, useRef, useState} from 'react';
import {LogOut, Settings, UserRound} from 'lucide-react';
import {api} from '../lib';
import {Button} from '../components';

export function MenuConta({nome, onSettings, onLogout, onStudentArea}: {nome: string; onSettings?: () => void; onLogout: () => void; onStudentArea?: () => void}) {
  const menu = useRef<HTMLDetailsElement>(null);
  const [imagem, setImagem] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    const atualizarFoto = () => {
      void api<{imagem: string | null}>('/perfil/foto', {signal: controller.signal})
        .then(foto => { if (!controller.signal.aborted) setImagem(foto.imagem); })
        .catch(() => { if (!controller.signal.aborted) setImagem(null); });
    };
    const fecharFora = (event: PointerEvent | FocusEvent) => {
      if (menu.current?.open && event.target instanceof Node && !menu.current.contains(event.target)) menu.current.open = false;
    };
    atualizarFoto();
    window.addEventListener('tatame:foto-updated', atualizarFoto);
    document.addEventListener('pointerdown', fecharFora);
    document.addEventListener('focusin', fecharFora);
    return () => {
      controller.abort();
      window.removeEventListener('tatame:foto-updated', atualizarFoto);
      document.removeEventListener('pointerdown', fecharFora);
      document.removeEventListener('focusin', fecharFora);
    };
  }, []);
  const escolherOpcao = (acao: () => void) => {
    if (menu.current) menu.current.open = false;
    acao();
  };
  return <details className="menu-conta" ref={menu} onKeyDown={event => {
    if (event.key !== 'Escape' || !event.currentTarget.open) return;
    event.currentTarget.open = false;
    event.currentTarget.querySelector('summary')?.focus();
  }}>
    <summary aria-label={`Abrir menu da conta de ${nome}`}>
      {imagem ? <img src={imagem} alt="" onError={() => setImagem(null)}/> : <UserRound size={22} aria-hidden="true"/>}
    </summary>
    <div className="menu-conta-opcoes">
      {onStudentArea&&<Button variant="ghost" onClick={() => escolherOpcao(onStudentArea)}><UserRound size={16} aria-hidden="true"/>Área do aluno</Button>}
      {onSettings&&<Button variant="ghost" onClick={() => escolherOpcao(onSettings)}><Settings size={16} aria-hidden="true"/>Configurações</Button>}
      <Button variant="ghost" onClick={() => escolherOpcao(onLogout)}><LogOut size={16} aria-hidden="true"/>Sair</Button>
    </div>
  </details>;
}
