import { useState } from 'react';
import { useQuebraGelosJogos } from '../../content/useQuebraGelos';
import type { QuebraGeloJogoConteudo } from '../../content/types';
import { useRouter } from '../../router/Router';
import { Icon } from '../../icons/Icon';
import { CatalogCard } from '../CatalogCard';
import { filtrarPorTipo, sortearQuebraGelo, type FiltroTipo } from './catalogoFiltro';
import { formatarDuracao, formatarIdade, formatarJogadores } from './metaFormat';
import { EsqueletoCatalogo } from '../esqueleto/Esqueleto';
import { mensagemFalha, useOnline } from '../../offline/useOffline';
import styles from './Catalogo.module.css';

const PILLS: { valor: FiltroTipo; rotulo: string }[] = [
  { valor: 'todos', rotulo: 'Todos' },
  { valor: 'leitura', rotulo: 'Só leitura' },
  { valor: 'sorteio', rotulo: 'Com sorteio' },
];

function meta(conteudo: QuebraGeloJogoConteudo): string | undefined {
  const partes = [
    formatarJogadores(conteudo.jogadores),
    formatarIdade(conteudo.idade_minima),
    formatarDuracao(conteudo.duracao_minutos),
  ].filter((p): p is string => Boolean(p));
  return partes.length > 0 ? partes.join(' · ') : undefined;
}

export function Catalogo() {
  const { jogos, erro } = useQuebraGelosJogos();
  const online = useOnline();
  const [filtro, setFiltro] = useState<FiltroTipo>('todos');
  const { navigate } = useRouter();

  return (
    <div className={styles.wrapper}>
      <div className={styles.titulo}>Quebra-gelos</div>

      <div className={styles.pills}>
        {PILLS.map((p) => (
          <button
            key={p.valor}
            type="button"
            className={`${styles.pill} ${filtro === p.valor ? styles.pillAtiva : ''}`}
            onClick={() => setFiltro(p.valor)}
          >
            {p.rotulo}
          </button>
        ))}
      </div>

      {jogos && sortearQuebraGelo(jogos) && (
        <button
          type="button"
          className={styles.sortear}
          onClick={() => {
            const escolhido = sortearQuebraGelo(jogos);
            if (escolhido) navigate(`/quebra-gelos/${escolhido.id}`);
          }}
        >
          <Icon name="dices" />
          <span>Sortear um quebra-gelo</span>
        </button>
      )}

      {erro && <div className={styles.vazio} role="alert">{mensagemFalha('os quebra-gelos', online)}</div>}
      {!erro && jogos === null && <EsqueletoCatalogo rotulo="Carregando quebra-gelos" />}
      {!erro && jogos !== null && jogos.length === 0 && (
        <div className={styles.vazio}>Nenhum quebra-gelo cadastrado ainda.</div>
      )}

      {jogos &&
        jogos.length > 0 &&
        (() => {
          const filtrados = filtrarPorTipo(jogos, filtro);
          if (filtrados.length === 0) {
            return <div className={styles.vazio}>Nada encontrado para este filtro.</div>;
          }
          return (
            <div className={styles.grid}>
              {filtrados.map((j) => {
                const conteudo = j.conteudo as QuebraGeloJogoConteudo;
                return (
                  <CatalogCard
                    key={j.id}
                    to={`/quebra-gelos/${j.id}`}
                    icone={conteudo.icone}
                    titulo={j.nome}
                    meta={meta(conteudo)}
                  />
                );
              })}
            </div>
          );
        })()}
    </div>
  );
}
