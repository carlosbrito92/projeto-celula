import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../icons/Icon';
import styles from './MenuLeitura.module.css';

interface Props {
  modoAnotacao: boolean;
  exportando: boolean;
  aoAlternarModo: () => void;
  aoAbrirAnotacoes: () => void;
  aoExportar: () => void;
}

/** Menu "⋯" da barra de leitura: anotações e PDF, que saíram da barra para sobrar largura ao título. */
export function MenuLeitura({ modoAnotacao, exportando, aoAlternarModo, aoAbrirAnotacoes, aoExportar }: Props) {
  const [aberto, setAberto] = useState(false);
  const raizRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    function aoClicarFora(e: PointerEvent) {
      if (raizRef.current && !raizRef.current.contains(e.target as Node)) setAberto(false);
    }
    function aoTeclar(e: KeyboardEvent) {
      if (e.key === 'Escape') setAberto(false);
    }
    document.addEventListener('pointerdown', aoClicarFora);
    document.addEventListener('keydown', aoTeclar);
    return () => {
      document.removeEventListener('pointerdown', aoClicarFora);
      document.removeEventListener('keydown', aoTeclar);
    };
  }, [aberto]);

  function escolher(acao: () => void) {
    setAberto(false);
    acao();
  }

  return (
    <div ref={raizRef} className={styles.raiz}>
      <button
        type="button"
        className={`${styles.botao} ${modoAnotacao ? styles.botaoAtivo : ''}`}
        aria-label={modoAnotacao ? 'Mais opções (modo de anotação ligado)' : 'Mais opções'}
        aria-haspopup="true"
        aria-expanded={aberto}
        onClick={() => setAberto((v) => !v)}
      >
        <Icon name="ellipsis" />
        {modoAnotacao && <span className={styles.ponto} aria-hidden="true" />}
      </button>
      {aberto && (
        <div className={styles.painel}>
          <button
            type="button"
            className={styles.item}
            aria-pressed={modoAnotacao}
            onClick={() => escolher(aoAlternarModo)}
          >
            <Icon name="pen-line" />
            <span>{modoAnotacao ? 'Sair do modo de anotação' : 'Anotar no texto'}</span>
          </button>
          <button type="button" className={styles.item} onClick={() => escolher(aoAbrirAnotacoes)}>
            <Icon name="notebook-pen" />
            <span>Minhas anotações</span>
          </button>
          <button type="button" className={styles.item} disabled={exportando} onClick={() => escolher(aoExportar)}>
            <Icon name="file-down" />
            <span>Exportar como PDF</span>
          </button>
        </div>
      )}
    </div>
  );
}
