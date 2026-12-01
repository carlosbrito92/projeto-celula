import { useEffect, useRef } from 'react';
import { Icon } from '../../icons/Icon';
import { rotuloPosicao, type PontoNavegavel } from './posicaoLeitura';
import styles from './SeletorSecoes.module.css';

export interface ItemSeletor extends PontoNavegavel {
  /** Ponto ainda sem conteúdo: aparece na lista, mas não navega. */
  pendente?: boolean;
}

interface BotaoProps {
  pontosNavegaveis: PontoNavegavel[];
  ativoIndex: number;
  idResumoFinal: string;
  aberto: boolean;
  aoAbrir: () => void;
}

/** Linha da barra sticky: "2 de 7 · título da seção ▾". Toque abre a lista (FolhaSecoes). */
export const BotaoSeletorSecoes = ({ pontosNavegaveis, ativoIndex, idResumoFinal, aberto, aoAbrir }: BotaoProps) => {
  const { posicao, titulo } = rotuloPosicao(ativoIndex, pontosNavegaveis, idResumoFinal);
  return (
    <nav aria-label="Tópicos" className={styles.nav}>
      <button
        type="button"
        id="seletor-secoes"
        className={styles.botao}
        aria-haspopup="dialog"
        aria-expanded={aberto}
        onClick={aoAbrir}
      >
        {posicao && <span className={styles.posicao}>{posicao}</span>}
        <span className={styles.titulo}>{titulo || 'Tópicos'}</span>
        <Icon name="chevron-down" className={styles.seta} />
      </button>
    </nav>
  );
};

interface FolhaProps {
  itens: ItemSeletor[];
  ativoId: string | null;
  /** Presente quando a mensagem tem versão resumida. */
  aoAbrirResumo?: () => void;
  aoEscolher: (id: string) => void;
  aoFechar: () => void;
}

/**
 * Lista de todos os tópicos, com o título inteiro, que sobe do rodapé.
 * Fica fora do header sticky (que cria um contexto de empilhamento abaixo da
 * barra de abas) e é irmã do conteúdo, como o overlay de stories.
 */
export function FolhaSecoes({ itens, ativoId, aoAbrirResumo, aoEscolher, aoFechar }: FolhaProps) {
  const ativoRef = useRef<HTMLButtonElement>(null);
  const fecharRef = useRef<HTMLButtonElement>(null);

  // Foco ao abrir (no tópico atual) e de volta ao botão ao fechar; Esc fecha;
  // a página atrás não rola enquanto a lista está aberta.
  useEffect(() => {
    (ativoRef.current ?? fecharRef.current)?.focus();
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function aoTeclar(e: KeyboardEvent) {
      if (e.key === 'Escape') aoFechar();
    }
    document.addEventListener('keydown', aoTeclar);
    return () => {
      document.removeEventListener('keydown', aoTeclar);
      document.body.style.overflow = anterior;
      document.getElementById('seletor-secoes')?.focus();
    };
    // aoFechar muda a cada render do pai; o efeito só deve rodar ao abrir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={styles.fundo} onClick={aoFechar}>
      <div
        className={styles.folha}
        role="dialog"
        aria-modal="true"
        aria-label="Tópicos da mensagem"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.folhaTopo}>
          <div className={styles.folhaTitulo}>Tópicos</div>
          <button ref={fecharRef} type="button" className={styles.fechar} aria-label="Fechar lista de tópicos" onClick={aoFechar}>
            <Icon name="x" />
          </button>
        </div>
        <ul className={styles.lista}>
          {aoAbrirResumo && (
            <li>
              <button type="button" className={`${styles.item} ${styles.itemResumo}`} onClick={aoAbrirResumo}>
                <span className={styles.itemNumero}>
                  <Icon name="book-open" />
                </span>
                <span className={styles.itemTitulo}>Versão resumida</span>
              </button>
            </li>
          )}
          {itens.map((item) => {
            const ativo = item.id === ativoId;
            return (
              <li key={item.id}>
                <button
                  ref={ativo ? ativoRef : undefined}
                  type="button"
                  className={`${styles.item} ${ativo ? styles.itemAtivo : ''}`}
                  aria-current={ativo ? 'true' : undefined}
                  disabled={item.pendente}
                  onClick={() => aoEscolher(item.id)}
                >
                  <span className={styles.itemNumero}>{item.numero}</span>
                  <span className={styles.itemTitulo}>{item.titulo}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
