import { useId, useRef, useState } from 'react';
import type { Bloco, BlocoDiagrama } from './types';
import { DIAGRAMA_ATRIBUTOS, DIAGRAMA_ELEMENTOS } from './validarPregacao';
import { useGoogleFont } from '../themes/useGoogleFont';
import { UnidadeAnotavel } from '../screens/pregacoes/anotacoes/UnidadeAnotavel';
import { useStoryContext } from '../screens/pregacoes/story/StoryContext';
import { Icon } from '../icons/Icon';
import { limparNegrito } from './segmentos';
import { ComponenteTemaRenderer } from './ComponenteTemaRenderer';
import { TextoComKeywords } from './Keyword';
import styles from './BlockRenderer.module.css';

interface Props {
  bloco: Bloco;
  secaoId: string;
  blocoIndex: number;
}

/** Botão "Criar imagem" (stories) — some fora da Leitura e fica de fora do PDF. */
function BotaoStory({ texto, referencia }: { texto: string; referencia?: string }) {
  const story = useStoryContext();
  if (!story) return null;
  return (
    <button
      type="button"
      className={styles.botaoStory}
      data-html2canvas-ignore="true"
      onClick={() => story.abrirStory({ texto: limparNegrito(texto).textoLimpo, referencia })}
    >
      <Icon name="image" /> Criar imagem
    </button>
  );
}

const ELEMENTOS_OK = new Set<string>(DIAGRAMA_ELEMENTOS.map((e) => e.toLowerCase()));
const ATRIBUTOS_OK = new Set<string>(DIAGRAMA_ATRIBUTOS.map((a) => a.toLowerCase()));
const FONTE_DIAGRAMA = 'https://fonts.googleapis.com/css2?family=Oswald:wght@400;600;700&display=swap';

/**
 * Sanitização no render (defesa em profundidade; o validador é o primeiro
 * portão): reconstrói só os elementos e atributos da allowlist do validador,
 * via DOMParser, sem dependência nova. `url()` só local (`url(#id)`).
 */
export function sanitizarSvgDiagrama(svg: string): string {
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
  const raiz = doc.documentElement;
  if (!raiz || raiz.nodeName !== 'svg' || doc.getElementsByTagName('parsererror').length > 0) return '';
  const limpar = (el: Element) => {
    for (const filho of Array.from(el.children)) {
      if (!ELEMENTOS_OK.has(filho.nodeName.toLowerCase())) filho.remove();
      else limpar(filho);
    }
    for (const a of Array.from(el.attributes)) {
      const valor = a.value.trim();
      const urlExterna = /url\(/i.test(valor) && !/^url\(#[\w-]+\)$/.test(valor);
      if (!ATRIBUTOS_OK.has(a.name.toLowerCase()) || urlExterna || /javascript:/i.test(valor)) el.removeAttribute(a.name);
    }
  };
  limpar(raiz);
  return new XMLSerializer().serializeToString(raiz);
}

/** Bloco `diagrama`: botão recolhido; aberto, o SVG ocupa a largura da coluna (até 480px), sem rolagem lateral. */
function Diagrama({ bloco }: { bloco: BlocoDiagrama }) {
  const [aberto, setAberto] = useState(bloco.colapsado === false);
  const [jaAbriu, setJaAbriu] = useState(aberto);
  const idPainel = useId();
  const botaoRef = useRef<HTMLButtonElement>(null);
  // Oswald só quando o primeiro painel abre (o SVG tem fallbacks condensados e textLength).
  useGoogleFont(jaAbriu ? FONTE_DIAGRAMA : undefined);

  function alternar() {
    if (!aberto) {
      setAberto(true);
      setJaAbriu(true);
      return;
    }
    setAberto(false);
    // O painel é alto: ao recolher, volta ao botão se ele ficou acima da tela.
    const depois = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (f: () => void) => setTimeout(f, 0);
    depois(() => {
      const botao = botaoRef.current;
      if (botao && botao.getBoundingClientRect().top < 0) botao.scrollIntoView({ block: 'start' });
    });
  }

  return (
    <div className={styles.diagrama} data-html2canvas-ignore={aberto ? undefined : 'true'}>
      <button
        ref={botaoRef}
        type="button"
        className={styles.diagramaBotao}
        aria-expanded={aberto}
        aria-controls={idPainel}
        onClick={alternar}
      >
        <span className={styles.diagramaTextos}>
          <span className={styles.diagramaTitulo}>{aberto ? 'Recolher painel' : bloco.titulo}</span>
          {!aberto && <span className={styles.diagramaDica}>Toque para ver o painel completo</span>}
        </span>
        <span className={`${styles.diagramaChevron} ${aberto ? styles.diagramaChevronAberto : ''}`}>
          <Icon name="chevron-down" />
        </span>
      </button>
      {aberto && (
        <div
          id={idPainel}
          role="region"
          aria-label={bloco.descricao}
          className={styles.diagramaPainel}
          dangerouslySetInnerHTML={{ __html: sanitizarSvgDiagrama(bloco.svg) }}
        />
      )}
    </div>
  );
}

export function BlockRenderer({ bloco, secaoId, blocoIndex }: Props) {
  switch (bloco.tipo) {
    case 'paragrafo':
      return (
        <p className={styles.paragrafo}>
          <UnidadeAnotavel secaoId={secaoId} unidade={String(blocoIndex)} texto={bloco.texto} />
        </p>
      );

    case 'versiculo':
      return (
        <div className={styles.versiculo}>
          <div className={styles.versiculoTexto}>
            “<UnidadeAnotavel secaoId={secaoId} unidade={String(blocoIndex)} texto={bloco.texto} />”
          </div>
          <div className={styles.versiculoReferencia}>{bloco.referencia}</div>
          <BotaoStory texto={bloco.texto} referencia={bloco.referencia} />
        </div>
      );

    case 'callout':
      return (
        <div className={styles.callout}>
          <UnidadeAnotavel secaoId={secaoId} unidade={String(blocoIndex)} texto={bloco.texto} />
          <BotaoStory texto={bloco.texto} />
        </div>
      );

    case 'frase_chave':
      return (
        <div className={styles.fraseChave}>
          <UnidadeAnotavel secaoId={secaoId} unidade={String(blocoIndex)} texto={bloco.texto} />
          <BotaoStory texto={bloco.texto} />
        </div>
      );

    case 'lista':
      return (
        <ul className={styles.lista}>
          {bloco.itens.map((item, i) => (
            <li key={i} className={styles.listaItem}>
              <UnidadeAnotavel secaoId={secaoId} unidade={`${blocoIndex}:${i}`} texto={item} />
            </li>
          ))}
        </ul>
      );

    case 'componente_tema':
      return <ComponenteTemaRenderer bloco={bloco} />;

    case 'subtitulo':
      return <h3 className={styles.subtitulo}>{bloco.texto}</h3>;

    case 'citacao':
      return (
        <blockquote className={styles.citacao}>
          <div className={styles.citacaoTexto}>
            “<TextoComKeywords texto={bloco.texto} />”
          </div>
          <div className={styles.citacaoAutor}>— {bloco.autor}</div>
        </blockquote>
      );

    case 'glossario':
      return (
        <div className={styles.glossario}>
          <div className={styles.glossarioTermo}>{bloco.termo}</div>
          <div className={styles.glossarioEtimologia}>
            <TextoComKeywords texto={bloco.etimologia} />
          </div>
          <div className={styles.glossarioSignificado}>
            <TextoComKeywords texto={bloco.significado_no_texto} />
          </div>
          {bloco.uso_indevido && (
            <div className={styles.glossarioUsoIndevido}>
              <span className={styles.glossarioUsoIndevidoLabel}>Uso indevido comum</span>
              <TextoComKeywords texto={bloco.uso_indevido} />
            </div>
          )}
        </div>
      );

    case 'pergunta':
      return (
        <div className={styles.pergunta}>
          <TextoComKeywords texto={bloco.texto} />
        </div>
      );

    case 'resposta':
      return (
        <div className={styles.resposta}>
          <TextoComKeywords texto={bloco.texto} />
        </div>
      );

    case 'diagrama':
      return <Diagrama bloco={bloco} />;

    default:
      return null;
  }
}
