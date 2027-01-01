import { useState } from 'react';
import { Trophy } from 'lucide-react';
import { Button, Modal } from '../components';
import { useGraduacoes } from '../graduacoes';
import { atlasTrofeus, trofeuDaFaixa } from '../trofeus-faixas';

export function HomenagemFaixa({ faixa, chaveVista, nome, responsavel, onClose }: {
  faixa: string; chaveVista: string; nome: string; responsavel: boolean; onClose?:()=>void;
}) {
  const catalogo = useGraduacoes();
  const referenciaVisual = catalogo?.faixas.find(item => item.nome === faixa)?.referenciaVisual;
  const trofeu = trofeuDaFaixa(faixa, referenciaVisual);
  const [aberta, setAberta] = useState(() => {
    try { return localStorage.getItem(chaveVista) !== '1'; }
    catch { return true; }
  });
  const fechar = () => {
    try { localStorage.setItem(chaveVista, '1'); }
    catch { /* A dispensa continua valendo na sessão atual. */ }
    setAberta(false); onClose?.();
  };
  const primeiroNome = nome.trim().split(/\s+/)[0];
  if (!aberta) return null;

  return <Modal className="modal-homenagem-faixa" title={responsavel ? `Nova faixa para ${primeiroNome}!` : `Parabéns, ${primeiroNome}!`} onClose={fechar}>
    <div className="homenagem-faixa">
      {trofeu && !trofeu.reservado ? <span className="homenagem-faixa-arte" role="img" aria-label={`Troféu da faixa ${faixa}`}
        style={{aspectRatio: `${atlasTrofeus.larguraRecorte}/${atlasTrofeus.alturaRecorte}`}}>
        <img src={atlasTrofeus.url} alt="" draggable={false} style={{
          width: `${100 * atlasTrofeus.largura / atlasTrofeus.larguraRecorte}%`,
          left: `${-100 * trofeu.x / atlasTrofeus.larguraRecorte}%`,
          top: `${-100 * trofeu.y / atlasTrofeus.alturaRecorte}%`,
        }}/>
        <span className={`homenagem-faixa-placa${trofeu.linhasPlaca.length === 2 ? ' placa-dupla' : ''}`}
          style={{top: `${100 * trofeu.placaY / atlasTrofeus.alturaRecorte}%`}}>
          {trofeu.linhasPlaca.map(linha => <span key={linha}>{linha}</span>)}
        </span>
      </span> : <>
        <span className="homenagem-faixa-trofeu" aria-hidden="true"><Trophy size={42}/></span>
        <strong>{faixa}</strong>
      </>}
      <p>Uma nova faixa, um novo capítulo. Cada treino, cada desafio e cada superação fizeram parte dessa conquista. Continue evoluindo. Oss!</p>
      <Button onClick={fechar}>Continuar</Button>
    </div>
  </Modal>;
}
