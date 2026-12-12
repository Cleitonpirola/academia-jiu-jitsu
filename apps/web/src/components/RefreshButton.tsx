import {useState, type ComponentProps} from 'react';
import {RefreshCw} from 'lucide-react';
import {Button} from '../components';

export function RefreshButton({children, onRefresh, disabled, ...props}: Omit<ComponentProps<typeof Button>, 'onClick'> & {onRefresh: () => Promise<unknown>}) {
  const [atualizando, setAtualizando] = useState(false);
  async function atualizar() {
    setAtualizando(true);
    try {
      await Promise.allSettled([Promise.resolve().then(onRefresh), new Promise(resolve => window.setTimeout(resolve, 450))]);
    } finally {
      setAtualizando(false);
    }
  }
  return <Button {...props} disabled={disabled || atualizando} aria-busy={atualizando} onClick={() => void atualizar()}>
    <RefreshCw size={15} aria-hidden="true" className={atualizando ? 'refresh-girando' : undefined}/>
    {children && (atualizando ? 'Atualizando…' : children)}
  </Button>;
}
