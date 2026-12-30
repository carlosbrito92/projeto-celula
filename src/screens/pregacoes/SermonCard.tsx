import { Link } from '../../router/Router';
import { ThemeScope } from '../../themes/ThemeScope';
import { resolveTema, temaParaAparencia } from '../../themes/registry';
import { useAparencia } from '../../acessibilidade/usePreferencias';
import { formatDataPtBr } from '../../content/parseData';
import type { PregacaoResumo } from '../../content/types';
import styles from './SermonCard.module.css';

export interface ProgressoCard {
  /** 0–100, posição da rolagem. */
  valor: number;
  ponto: number;
  total: number;
}

interface SermonCardProps {
  pregacao: PregacaoResumo;
  destaque?: boolean;
  /** Leitura em andamento desta mensagem: barra e "ponto N de M" dentro do card. */
  progresso?: ProgressoCard;
  /** Chamado ao abrir o card (ex: marcar a retomada da leitura). */
  aoAbrir?: () => void;
  /** Várias mensagens no mesmo destaque: a síntese ocupa no máximo duas linhas. */
  resumida?: boolean;
}

export function SermonCard({ pregacao, destaque = false, progresso, aoAbrir, resumida = false }: SermonCardProps) {
  const aparencia = useAparencia();
  const tema = temaParaAparencia(resolveTema(pregacao.serie, pregacao.conteudo.metadados.tema_override), aparencia);
  const dataExibicao = formatDataPtBr(pregacao.data) ?? pregacao.conteudo.metadados.data;
  const fraseSintese = pregacao.conteudo.banner_intro?.frase_sintese;

  return (
    <ThemeScope tema={tema}>
      <Link
        to={`/pregacoes/${pregacao.id}`}
        className={`${styles.card} ${destaque ? styles.destaque : styles.compacto}`}
        onClick={aoAbrir}
      >
        {pregacao.serie && <span className={styles.badge}>{pregacao.serie}</span>}
        <div className={styles.titulo}>{pregacao.tema}</div>
        {destaque && fraseSintese && (
          <div className={`${styles.sintese} ${resumida ? styles.sinteseCurta : ''}`}>{fraseSintese}</div>
        )}
        {progresso && (
          <div className={styles.leitura}>
            <span
              className={styles.progresso}
              role="progressbar"
              aria-valuenow={progresso.valor}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${progresso.valor}% lido`}
            >
              <span style={{ width: `${progresso.valor}%` }} />
            </span>
            <span className={styles.leituraTexto}>
              {progresso.valor}% lido{progresso.total > 0 && ` · ponto ${Math.max(1, progresso.ponto)} de ${progresso.total}`}
            </span>
          </div>
        )}
        <div className={styles.rodape}>
          {pregacao.pregador && <span className={styles.pregador}>{pregacao.pregador}</span>}
          {pregacao.pregador && dataExibicao && <span>·</span>}
          {dataExibicao && <span>{dataExibicao}</span>}
        </div>
      </Link>
    </ThemeScope>
  );
}
