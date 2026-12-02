import { Link } from '../../router/Router';
import {
  CONTATO_PRIVACIDADE,
  PRIVACIDADE_ATUALIZADA_EM,
  RESUMO_PRIVACIDADE,
  SECOES_PRIVACIDADE,
} from './privacidade';
import styles from './Privacidade.module.css';

export function Privacidade() {
  return (
    <div className={styles.wrapper}>
      <div className={styles.cabecalho}>
        <Link to="/como-usar" className={styles.voltar}>
          <span aria-hidden="true">←</span>
          <span className={styles.srOnly}>Voltar</span>
        </Link>
        <h1 className={styles.titulo}>Privacidade</h1>
      </div>

      <p className={styles.resumo}>{RESUMO_PRIVACIDADE}</p>

      {SECOES_PRIVACIDADE.map((secao, i) => (
        <section key={secao.id} className={styles.secao} aria-labelledby={`privacidade-${secao.id}`}>
          <h2 id={`privacidade-${secao.id}`} className={styles.secaoTitulo}>
            <span className={styles.numero} aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            {secao.titulo}
          </h2>
          {secao.paragrafos?.map((p) => (
            <p key={p} className={styles.texto}>
              {p}
            </p>
          ))}
          {secao.itens && (
            <ul className={styles.itens}>
              {secao.itens.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
          {secao.id === 'contato' && (
            <p className={styles.texto}>
              <a href={CONTATO_PRIVACIDADE.url} className={styles.link} target="_blank" rel="noopener noreferrer">
                {CONTATO_PRIVACIDADE.rotulo}
              </a>
            </p>
          )}
        </section>
      ))}

      <p className={styles.data}>Atualizada em {PRIVACIDADE_ATUALIZADA_EM}.</p>
    </div>
  );
}
