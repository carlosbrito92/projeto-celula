import styles from './Esqueleto.module.css';

// Esqueleto de carregamento (design-skill: skeleton para conteúdo estruturado).
// O container é o único anunciado: texto real para leitor de tela, blocos
// decorativos com aria-hidden. Aparece com 300ms de atraso, só em CSS (sem
// timer): resposta rápida não pisca esqueleto.

interface Props {
  /** Texto para leitor de tela, ex: "Carregando pregações". */
  rotulo: string;
  children: React.ReactNode;
}

function Container({ rotulo, children }: Props) {
  return (
    <div className={styles.raiz} role="status" aria-busy="true">
      <span className={styles.srOnly}>{rotulo}</span>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

/** Grade de cards no formato do CatalogCard (Quebra-gelos e Utilitários). */
export function EsqueletoCatalogo({ rotulo, quantidade = 4 }: { rotulo: string; quantidade?: number }) {
  return (
    <Container rotulo={rotulo}>
      <div className={styles.grade}>
        {Array.from({ length: quantidade }, (_, i) => (
          <div key={i} className={`${styles.bloco} ${styles.card}`} />
        ))}
      </div>
    </Container>
  );
}

/** Biblioteca: destaque grande e três linhas de mensagem. */
export function EsqueletoBiblioteca({ rotulo }: { rotulo: string }) {
  return (
    <Container rotulo={rotulo}>
      <div className={styles.coluna}>
        <div className={`${styles.bloco} ${styles.destaque}`} />
        {[0, 1, 2].map((i) => (
          <div key={i} className={`${styles.bloco} ${styles.linha}`} />
        ))}
      </div>
    </Container>
  );
}
