import {useEffect, useState} from 'react';
import {Button} from './components';

const arquivosDaPagina = (pagina: Document) => Array.from(pagina.querySelectorAll(
  'script[type="module"][src^="/assets/"], link[rel="stylesheet"][href^="/assets/"]',
), elemento => elemento.getAttribute('src') ?? elemento.getAttribute('href')).sort().join('\n');

const versaoAberta = import.meta.env.PROD ? arquivosDaPagina(document) : '';

export function AtualizacaoDisponivel() {
  const [disponivel, setDisponivel] = useState(false);

  useEffect(() => {
    if (!versaoAberta || disponivel) return;
    const controller = new AbortController();
    let consultando = false;

    async function conferir() {
      if (document.hidden || consultando) return;
      consultando = true;
      try {
        const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]);
        const resposta = await fetch('/', {cache: 'no-store', signal});
        if (!resposta.ok) return;
        const pagina = new DOMParser().parseFromString(await resposta.text(), 'text/html');
        const versaoPublicada = arquivosDaPagina(pagina);
        if (versaoPublicada && versaoPublicada !== versaoAberta && !controller.signal.aborted) setDisponivel(true);
      } catch {
        // A aba atual continua disponível se a consulta falhar.
      } finally {
        consultando = false;
      }
    }

    void conferir();
    const timer = window.setInterval(conferir, 60_000);
    window.addEventListener('focus', conferir);
    document.addEventListener('visibilitychange', conferir);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener('focus', conferir);
      document.removeEventListener('visibilitychange', conferir);
    };
  }, [disponivel]);

  return disponivel && <aside className="app-update">
    <span role="status">Nova versão disponível</span>
    <Button onClick={() => window.location.reload()}>Atualizar Tatame</Button>
  </aside>;
}
