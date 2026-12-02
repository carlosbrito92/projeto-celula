import { useCallback, useEffect, useState } from 'react';
import { Link, useRouter } from '../../router/Router';
import { apiGet } from '../../lib/api';
import type { PregacaoRow } from '../../content/types';
import { apagarRascunho, criarRascunho, ErroEditorial, listarRascunhos, mensagemDeErro, type ResumoRascunho } from '../../editorial/api';
import { novaPregacao } from '../../editorial/modelo';
import { useAcessoEditorial } from '../../editorial/acesso';
import { derivarStatus, ROTULO_STATUS } from '../../editorial/status';
import { listarCorrigiveis, type PregacaoPublicada } from '../../editorial/publicadas';
import { CorrigirPublicada } from './CorrigirPublicada';
import { EntradaEditorial } from './EntradaEditorial';
import { GerarComIA } from './GerarComIA';
import styles from './Painel.module.css';

// Painel Editorial — etapa mínima (docs/painel-editorial.md §7.1): entrada por
// login (Clerk) e lista de rascunhos com status derivado. "Nova pregação"/"Editar"
// abrem o editor guiado (§7.2, Editor.tsx); "Gerar com IA" importa o JSON
// que a IA do líder gerou como rascunho novo (§7.3, GerarComIA.tsx);
// "Corrigir pregação publicada" abre o JSON de `main` no editor (§7.5).
// O login só mostra/esconde UI aqui; quem valida é o servidor, a cada request
// (token do Clerk; o cadastro fechado do Clerk é a trava de quem entra).

type Fase = 'entrada' | 'carregando' | 'lista' | 'erro';

const formatoData = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

function formatarData(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : formatoData.format(d);
}

async function pregacoesPublicadas(): Promise<PregacaoRow[]> {
  try {
    return await apiGet<PregacaoRow[]>('/pregacoes');
  } catch {
    return []; // sem a lista pública, nada aparece como "Publicado" — nunca quebra o painel
  }
}

export function Painel() {
  const { navigate } = useRouter();
  const [criando, setCriando] = useState(false);
  const { carregado, entrou, acesso, sair: sairDoClerk } = useAcessoEditorial();
  const [fase, setFase] = useState<Fase>('carregando');
  const [erro, setErro] = useState<string | null>(null);
  const [rascunhos, setRascunhos] = useState<ResumoRascunho[]>([]);
  const [publicados, setPublicados] = useState<Set<string>>(new Set());
  const [corrigiveis, setCorrigiveis] = useState<PregacaoPublicada[]>([]);
  const [confirmandoApagar, setConfirmandoApagar] = useState<string | null>(null);

  const sair = useCallback(() => {
    setRascunhos([]);
    setFase('entrada');
    void sairDoClerk();
  }, [sairDoClerk]);

  const carregar = useCallback(async () => {
    setFase('carregando');
    setErro(null);
    try {
      const [lista, linhas] = await Promise.all([listarRascunhos(acesso), pregacoesPublicadas()]);
      setRascunhos(lista);
      setPublicados(new Set(linhas.map((l) => l.arquivo_origem).filter((a): a is string => !!a)));
      setCorrigiveis(listarCorrigiveis(linhas));
      setFase('lista');
    } catch (e) {
      const status = e instanceof ErroEditorial ? e.status : -1;
      setErro(e instanceof ErroEditorial ? e.message : mensagemDeErro(-1));
      if (status === 401) {
        sair();
      } else {
        setFase('erro');
      }
    }
  }, [acesso, sair]);

  useEffect(() => {
    if (!carregado) return;
    if (entrou) void carregar();
    else setFase('entrada');
  }, [carregado, entrou, carregar]);

  const nova = async () => {
    if (!entrou) return;
    setCriando(true);
    setErro(null);
    try {
      const r = await criarRascunho(acesso, novaPregacao());
      navigate(`/editorial/${r.id}`);
    } catch (e) {
      setErro(e instanceof ErroEditorial ? e.message : mensagemDeErro(-1));
      setCriando(false);
    }
  };

  const apagar = async (id: string) => {
    if (!entrou) return;
    setConfirmandoApagar(null);
    try {
      await apagarRascunho(acesso, id);
      setRascunhos((rs) => rs.filter((r) => r.id !== id));
    } catch (e) {
      setErro(e instanceof ErroEditorial ? e.message : mensagemDeErro(-1));
    }
  };

  return (
    <div className={styles.wrapper}>
      <Link to="/" className={styles.voltar}>
        ← Biblioteca
      </Link>
      <div className={styles.titulo}>Painel Editorial</div>

      {fase === 'entrada' && <EntradaEditorial mensagem={erro} />}

      {fase === 'carregando' && <div className={styles.vazio}>Carregando…</div>}

      {fase === 'erro' && (
        <div className={styles.entrada}>
          <div className={styles.erro} role="alert">
            {erro}
          </div>
          <button className={styles.botaoPrimario} type="button" onClick={() => void carregar()}>
            Tentar de novo
          </button>
          <button className={styles.botaoSecundario} type="button" onClick={sair}>
            Sair
          </button>
        </div>
      )}

      {fase === 'lista' && (
        <>
          <div className={styles.barra}>
            <div className={styles.subtitulo}>Seus rascunhos</div>
            <button className={styles.botaoSecundario} type="button" onClick={sair}>
              Sair
            </button>
          </div>

          {erro && (
            <div className={styles.erro} role="alert">
              {erro}
            </div>
          )}

          <button className={styles.botaoPrimario} type="button" disabled={criando} onClick={() => void nova()}>
            {criando ? 'Criando…' : '+ Nova pregação'}
          </button>
          <GerarComIA acesso={acesso} />
          <CorrigirPublicada acesso={acesso} pregacoes={corrigiveis} rascunhos={rascunhos} />

          {rascunhos.length === 0 ? (
            <div className={styles.vazio}>Nenhum rascunho ainda.</div>
          ) : (
            <ul className={styles.lista}>
              {rascunhos.map((r) => {
                const status = derivarStatus(r, publicados);
                return (
                  <li key={r.id} className={styles.item}>
                    <div className={styles.itemTopo}>
                      <span className={`${styles.status} ${styles[status]}`}>{ROTULO_STATUS[status]}</span>
                      <span className={styles.data}>{formatarData(r.atualizado_em)}</span>
                    </div>
                    <div className={styles.tema}>{r.tema || 'Sem título'}</div>
                    <div className={styles.acoes}>
                      <Link to={`/editorial/${r.id}`} className={styles.botaoSecundario}>
                        Editar
                      </Link>
                      {confirmandoApagar === r.id ? (
                        <>
                          <button className={styles.botaoPerigo} type="button" onClick={() => void apagar(r.id)}>
                            Confirmar exclusão
                          </button>
                          <button className={styles.botaoSecundario} type="button" onClick={() => setConfirmandoApagar(null)}>
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <button className={styles.botaoSecundario} type="button" onClick={() => setConfirmandoApagar(r.id)}>
                          Apagar
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
