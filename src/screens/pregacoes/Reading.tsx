import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link } from '../../router/Router';
import { ThemeScope } from '../../themes/ThemeScope';
import { resolveTema, temaParaAparencia } from '../../themes/registry';
import { useAparencia } from '../../acessibilidade/usePreferencias';
import { usePregacao } from '../../content/usePregacoes';
import { formatDataPtBr } from '../../content/parseData';
import { consumirRetomar, lerUltimaLeitura, PROGRESSO_MINIMO, salvarUltimaLeitura } from '../../content/ultimaLeitura';
import { scrollToId, useRolouAlem, useScrollProgress, useSecaoAtiva } from './useLeituraNav';
import { ResumoCurtoOverlay } from './ResumoCurtoOverlay';
import { ConteudoLeitura, RESUMO_ID } from './ConteudoLeitura';
import { minutosDeLeitura } from './minutosDeLeitura';
import { useAnotacoes } from './anotacoes/useAnotacoes';
import { AnotacaoContext, type SelecaoNova } from './anotacoes/AnotacaoContext';
import { AnotacaoPopover, type PopoverEstado } from './anotacoes/AnotacaoPopover';
import { ListaAnotacoes } from './anotacoes/ListaAnotacoes';
import { MenuLeitura } from './MenuLeitura';
import { BotaoSeletorSecoes, FolhaSecoes, type ItemSeletor } from './SeletorSecoes';
import { exportarPdf } from './anotacoes/exportarPdf';
import { StoryContext } from './story/StoryContext';
import { StoryOverlay } from './story/StoryOverlay';
import type { TrechoStory } from './story/opcoes';
import { trechosDisponiveis } from './story/candidatos';
import { registrarUso } from '../../lib/uso';
import { Dica } from '../../onboarding/Dica';
import { useDica } from '../../onboarding/useDica';
import { marcarDicaVista } from '../../onboarding/dicasStorage';
import { DICA_AA, DICA_ANOTACOES, TEXTO_DICA, useDicaDaAbertura } from '../../onboarding/dicasLeitura';
import styles from './Reading.module.css';

const ESCALAS_FONTE = [1, 1.15, 1.3];

/** Rolagem (px) a partir da qual o título aparece na barra: o título grande do corpo já saiu da tela. */
const TITULO_NA_BARRA_APOS = 140;

const CLASSE_DICA = {
  [DICA_AA]: styles.dicaAa,
  [DICA_ANOTACOES]: styles.dicaAnotacoes,
};

export function Reading({ id }: { id: string }) {
  const { pregacao, erro, carregando } = usePregacao(id);
  const [escalaIndex, setEscalaIndex] = useState(0);
  const [resumoCurtoAberto, setResumoCurtoAberto] = useState(false);
  const [popoverEstado, setPopoverEstado] = useState<PopoverEstado | null>(null);
  const [listaAnotacoesAberta, setListaAnotacoesAberta] = useState(false);
  const [exportando, setExportando] = useState(false);
  const [seletorAberto, setSeletorAberto] = useState(false);
  const [trechoStory, setTrechoStory] = useState<{ texto: string; referencia?: string } | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const headerStickyRef = useRef<HTMLDivElement>(null);
  const navInferiorRef = useRef<HTMLElement>(null);

  // Hooks precisam rodar sempre, antes dos returns condicionais abaixo (carregando/erro)
  // — mesma disciplina do useIndiceFab que este hook substitui.
  const secoes = pregacao?.conteudo.secoes ?? [];
  const temResumo = (pregacao?.conteudo.resumo_final?.length ?? 0) > 0;
  const anotacoes = useAnotacoes(id, secoes);

  const pontosNavegaveis = useMemo(() => {
    const base = secoes.map((s) => ({ id: s.id, numero: s.numero, titulo: s.titulo }));
    if (temResumo) {
      base.push({ id: RESUMO_ID, numero: '↓', titulo: 'Resumo final' });
    }
    return base;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secoes, temResumo]);

  const idsNavegaveis = useMemo(() => pontosNavegaveis.map((p) => p.id), [pontosNavegaveis]);
  const ativoIndex = useSecaoAtiva(idsNavegaveis, resumoCurtoAberto);
  const progresso = useScrollProgress();
  const tituloNaBarra = useRolouAlem(TITULO_NA_BARRA_APOS);

  // Dica de uso: uma por abertura, só com o conteúdo carregado. A escolha fica
  // aqui (o Reading não desmonta com o resumo aberto); a visibilidade vem do
  // storage (useDica), porque a árvore abaixo remonta.
  const aparencia = useAparencia();
  const dicaDaAbertura = useDicaDaAbertura(id, !!pregacao);
  const dica = useDica(dicaDaAbertura);

  // "Continuar lendo" da página inicial (src/content/ultimaLeitura.ts): grava a
  // cada 5% de rolagem ou troca de ponto, e só depois que o leitor começou a ler.
  const pronta = !!pregacao;
  const degrau = Math.floor(progresso / 5);
  useEffect(() => {
    if (!pronta || progresso < PROGRESSO_MINIMO) return;
    salvarUltimaLeitura({
      id,
      progresso: Math.round(progresso),
      pontoId: idsNavegaveis[ativoIndex] ?? null,
      ponto: Math.min(ativoIndex + 1, secoes.length),
      totalPontos: secoes.length,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, pronta, degrau, ativoIndex]);

  // Aberta por "Continuar lendo": volta ao ponto onde o leitor parou.
  useEffect(() => {
    if (!pronta || !consumirRetomar(id)) return;
    const pontoId = lerUltimaLeitura()?.id === id ? lerUltimaLeitura()?.pontoId : null;
    if (pontoId) requestAnimationFrame(() => scrollToId(pontoId));
  }, [id, pronta]);

  if (carregando) {
    return <div className={styles.footer}>Carregando…</div>;
  }
  if (erro || !pregacao) {
    return <div className={styles.footer}>Pregação não encontrada.</div>;
  }

  // Clara e alto contraste (Ajustes de exibição) trocam as cores da série por uma paleta neutra legível.
  const tema = temaParaAparencia(resolveTema(pregacao.serie, pregacao.conteudo.metadados.tema_override), aparencia);
  const { conteudo } = pregacao;
  const dataExibicao = formatDataPtBr(pregacao.data) ?? conteudo.metadados.data;

  const candidatosStory = trechosDisponiveis(secoes);
  const itensSeletor: ItemSeletor[] = [
    ...conteudo.mapa_pontos.map((p) => ({ id: p.id, numero: p.numero, titulo: p.titulo, pendente: p.pendente })),
    ...(temResumo ? [{ id: RESUMO_ID, numero: '↓', titulo: 'Resumo final' }] : []),
  ];
  const anterior = pontosNavegaveis[ativoIndex - 1] ?? null;
  const proximo = pontosNavegaveis[ativoIndex + 1] ?? null;

  const anotacaoContextValue = {
    modoAnotacao: anotacoes.modoAnotacao,
    destaquesPorUnidade: anotacoes.destaquesPorUnidade,
    iniciarSelecao: (selecao: SelecaoNova) => setPopoverEstado({ tipo: 'nova', ...selecao }),
    abrirDestaque: (destaqueId: string, rect: DOMRect) =>
      setPopoverEstado({ tipo: 'editar', id: destaqueId, rect }),
  };

  const popoverChave = !popoverEstado
    ? null
    : popoverEstado.tipo === 'nova'
      ? `nova:${popoverEstado.secaoId}:${popoverEstado.unidade}:${popoverEstado.offsetInicio}:${popoverEstado.offsetFim}`
      : `editar:${popoverEstado.id}`;

  const resumoParaExibir = conteudo.resumo_lider ?? conteudo.resumo_curto;

  if (resumoCurtoAberto && resumoParaExibir) {
    return (
      <ThemeScope tema={tema}>
        <ResumoCurtoOverlay
          resumo={resumoParaExibir}
          escala={ESCALAS_FONTE[escalaIndex]}
          aoFechar={() => setResumoCurtoAberto(false)}
        />
      </ThemeScope>
    );
  }

  if (listaAnotacoesAberta) {
    return (
      <ThemeScope tema={tema}>
        <ListaAnotacoes
          secoes={secoes}
          api={anotacoes}
          aoFechar={() => setListaAnotacoesAberta(false)}
        />
      </ThemeScope>
    );
  }

  return (
    <ThemeScope tema={tema}>
      <StoryContext.Provider value={{ abrirStory: setTrechoStory }}>
      <AnotacaoContext.Provider value={anotacaoContextValue}>
      <div
        ref={wrapperRef}
        className={styles.wrapper}
        style={{ '--leitura-escala': ESCALAS_FONTE[escalaIndex] } as CSSProperties}
      >
        <div ref={headerStickyRef} className={styles.headerSticky}>
          <div className={styles.header}>
            <Link to="/" className={styles.voltar} aria-label="Voltar para a Biblioteca">
              ←
            </Link>
            {/* O título grande está no corpo; a barra só o repete depois que ele
                saiu da tela (e fica sem duplicata no DOM antes disso). */}
            {tituloNaBarra ? (
              <div className={styles.barraTitulo}>{pregacao.tema}</div>
            ) : (
              <div className={styles.barraEspaco} />
            )}
            <div className={styles.headerAcoes}>
              <button
                type="button"
                className={styles.botaoFonte}
                aria-label="Ajustar tamanho da fonte de leitura"
                onClick={() => {
                  setEscalaIndex((i) => (i + 1) % ESCALAS_FONTE.length);
                  marcarDicaVista(DICA_AA);
                }}
              >
                Aa
              </button>
              <MenuLeitura
                modoAnotacao={anotacoes.modoAnotacao}
                exportando={exportando}
                aoAlternarModo={() => {
                  anotacoes.alternarModoAnotacao();
                  marcarDicaVista(DICA_ANOTACOES);
                }}
                aoAbrirAnotacoes={() => setListaAnotacoesAberta(true)}
                aoExportar={async () => {
                  if (!wrapperRef.current) return;
                  setExportando(true);
                  try {
                    const ocultar = [headerStickyRef.current, navInferiorRef.current].filter(
                      (el): el is HTMLElement => el !== null,
                    );
                    await exportarPdf(wrapperRef.current, pregacao.tema, ocultar);
                    registrarUso('pdf_exportado');
                  } finally {
                    setExportando(false);
                  }
                }}
              />
            </div>
          </div>

          {conteudo.mapa_pontos.length > 0 && (
            <BotaoSeletorSecoes
              pontosNavegaveis={pontosNavegaveis}
              ativoIndex={ativoIndex}
              idResumoFinal={RESUMO_ID}
              aberto={seletorAberto}
              aoAbrir={() => setSeletorAberto(true)}
            />
          )}

          <div className={styles.progressoBarra}>
            <div className={styles.progressoPreenchimento} style={{ width: `${progresso}%` }} />
          </div>

          {/* Dentro do header sticky de propósito: o export de PDF oculta o
              header (visibility), então a dica some junto; e fica fora do
              conteúdo anotável, sem tocar na seleção de texto. */}
          {dica.visivel && dicaDaAbertura && (
            <Dica
              texto={TEXTO_DICA[dicaDaAbertura]}
              aoEntender={dica.dispensar}
              className={CLASSE_DICA[dicaDaAbertura]}
            />
          )}
        </div>

        {anotacoes.modoAnotacao && (
          <div className={styles.hintAnotacao}>
            Modo de anotação ativo — selecione um trecho de texto pra grifar. Para sair, abra o
            menu ⋯ e escolha "Sair do modo de anotação".
          </div>
        )}

        <div className={styles.tituloCorpo}>
          <h1 className={styles.headerTitulo}>{pregacao.tema}</h1>
          <div className={styles.headerMeta}>
            {pregacao.pregador && <span>{pregacao.pregador}</span>}
            {pregacao.pregador && dataExibicao && <span>·</span>}
            {dataExibicao && <span>{dataExibicao}</span>}
            {pregacao.texto_base && <span>· {pregacao.texto_base}</span>}
          </div>
        </div>

        <ConteudoLeitura
          serie={pregacao.serie}
          conteudo={conteudo}
          pregador={pregacao.pregador}
          dataExibicao={dataExibicao}
          aoAbrirResumo={resumoParaExibir ? () => setResumoCurtoAberto(true) : undefined}
          minutosResumo={resumoParaExibir ? minutosDeLeitura(resumoParaExibir) : undefined}
        />

        {(anterior || proximo) && (
          <nav ref={navInferiorRef} className={styles.navInferior} aria-label="Navegação entre tópicos">
            <button
              type="button"
              className={styles.navBotao}
              aria-label="Tópico anterior"
              disabled={!anterior}
              onClick={() => anterior && scrollToId(anterior.id)}
            >
              ‹
            </button>
            <div className={styles.navCentro}>
              {proximo ? (
                <>
                  <span className={styles.navLabel}>Próximo · Tópico {proximo.numero}</span>
                  <span className={styles.navTitulo}>{proximo.titulo}</span>
                </>
              ) : (
                <span className={styles.navLabel}>Fim da mensagem</span>
              )}
            </div>
            <button
              type="button"
              className={styles.navBotao}
              aria-label="Próximo tópico"
              disabled={!proximo}
              onClick={() => proximo && scrollToId(proximo.id)}
            >
              ›
            </button>
          </nav>
        )}
      </div>
      {popoverEstado && (
        <AnotacaoPopover
          key={popoverChave}
          estado={popoverEstado}
          api={anotacoes}
          aoFechar={() => setPopoverEstado(null)}
        />
      )}
      </AnotacaoContext.Provider>
      {seletorAberto && (
        <FolhaSecoes
          itens={itensSeletor}
          ativoId={idsNavegaveis[ativoIndex] ?? null}
          aoAbrirResumo={
            resumoParaExibir
              ? () => {
                  setSeletorAberto(false);
                  setResumoCurtoAberto(true);
                }
              : undefined
          }
          aoEscolher={(id) => {
            setSeletorAberto(false);
            requestAnimationFrame(() => scrollToId(id));
          }}
          aoFechar={() => setSeletorAberto(false)}
        />
      )}
      {trechoStory && (
        <StoryOverlay
          candidatos={candidatosStory}
          trecho={
            {
              itens: [trechoStory],
              titulo: pregacao.tema,
              pregador: pregacao.pregador,
              serie: pregacao.serie,
              data: dataExibicao,
            } satisfies TrechoStory
          }
          tema={tema}
          aoFechar={() => setTrechoStory(null)}
        />
      )}
      </StoryContext.Provider>
    </ThemeScope>
  );
}
