import { Link } from '../../router/Router';
import {
  PREFERENCIAS_PADRAO,
  salvarPreferencias,
  type Aparencia,
  type TamanhoTexto,
} from '../../acessibilidade/preferencias';
import { usePreferencias } from '../../acessibilidade/usePreferencias';
import styles from './Ajustes.module.css';

const TAMANHOS: ReadonlyArray<{ valor: TamanhoTexto; rotulo: string; dica: string }> = [
  { valor: 'normal', rotulo: 'Normal', dica: 'O tamanho de sempre.' },
  { valor: 'grande', rotulo: 'Grande', dica: 'Um pouco maior.' },
  { valor: 'maior', rotulo: 'Maior', dica: 'Bem maior.' },
  { valor: 'maximo', rotulo: 'Máximo', dica: 'O maior tamanho.' },
];

const APARENCIAS: ReadonlyArray<{ valor: Aparencia; rotulo: string; dica: string }> = [
  { valor: 'escura', rotulo: 'Escura', dica: 'Fundo escuro, com as cores de cada série. É o jeito de sempre.' },
  { valor: 'clara', rotulo: 'Clara', dica: 'Fundo claro. Na leitura, cores neutras no lugar das cores da série.' },
  { valor: 'contraste', rotulo: 'Alto contraste', dica: 'Preto, branco e amarelo, para enxergar melhor.' },
  { valor: 'automatica', rotulo: 'Seguir o aparelho', dica: 'Usa o modo claro, escuro ou de alto contraste do seu celular.' },
];

interface GrupoProps<T extends string> {
  titulo: string;
  nome: string;
  opcoes: ReadonlyArray<{ valor: T; rotulo: string; dica: string }>;
  atual: T;
  aoEscolher: (v: T) => void;
}

function Grupo<T extends string>({ titulo, nome, opcoes, atual, aoEscolher }: GrupoProps<T>) {
  return (
    <fieldset className={styles.grupo}>
      <legend className={styles.legenda}>{titulo}</legend>
      <div className={styles.opcoes}>
        {opcoes.map((o) => (
          <label key={o.valor} className={styles.opcao}>
            <input
              type="radio"
              name={nome}
              value={o.valor}
              checked={atual === o.valor}
              onChange={() => aoEscolher(o.valor)}
              className={styles.radio}
            />
            <span className={styles.marca} aria-hidden="true" />
            <span className={styles.textos}>
              <span className={styles.rotulo}>{o.rotulo}</span>
              <span className={styles.dica}>{o.dica}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Ajustes de exibição (Fase 3, público 50+): tamanho do texto e cores do app todo. */
export function Ajustes() {
  const prefs = usePreferencias();
  const mudou = prefs.tamanhoTexto !== PREFERENCIAS_PADRAO.tamanhoTexto || prefs.aparencia !== PREFERENCIAS_PADRAO.aparencia;

  return (
    <div className={styles.wrapper}>
      <div className={styles.cabecalho}>
        <Link to="/" className={styles.voltar}>
          <span aria-hidden="true">←</span>
          <span className={styles.srOnly}>Voltar</span>
        </Link>
        <h1 className={styles.titulo}>Ajustes de exibição</h1>
      </div>

      <p className={styles.amostra}>
        Esta é uma amostra: o texto desta tela muda na hora, e a sua escolha fica guardada neste aparelho.
      </p>

      <Grupo
        titulo="Tamanho do texto"
        nome="tamanho-texto"
        opcoes={TAMANHOS}
        atual={prefs.tamanhoTexto}
        aoEscolher={(tamanhoTexto) => salvarPreferencias({ ...prefs, tamanhoTexto })}
      />
      <Grupo
        titulo="Cores"
        nome="aparencia"
        opcoes={APARENCIAS}
        atual={prefs.aparencia}
        aoEscolher={(aparencia) => salvarPreferencias({ ...prefs, aparencia })}
      />

      <p className={styles.nota}>Na leitura, o botão “Aa” ainda ajusta o tamanho só daquela pregação, por cima do que você escolheu aqui.</p>

      <button type="button" className={styles.restaurar} disabled={!mudou} onClick={() => salvarPreferencias(PREFERENCIAS_PADRAO)}>
        Voltar ao padrão
      </button>
    </div>
  );
}
