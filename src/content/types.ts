// Tipos do schema de conteúdo de pregação — espelha docs/geracao-pregacao.md.

export interface Metadados {
  serie: string;
  capitulo?: string;
  tema: string;
  data?: string;
  pregador?: string;
  texto_base?: string;
  modo_origem?: 'A' | 'B';
  /** Aponta explicitamente para um tema (ex: "Estilo #3") quando serie não resolve um. Ver docs/estilos-pregacao.md § Resolução de tema. */
  tema_override?: string;
}

export interface VersiculoAncora {
  referencia: string;
  texto: string;
}

export interface AvisoProximaSerie {
  texto: string;
}

export interface BannerIntro {
  /** Recapitulação/enquadramento editorial antes da frase-síntese. Ex: "Segundo capítulo da série X...". */
  contextualizacao?: string;
  /** Mesmo formato de variante/dados de ComponenteTemaVariante, mas no nível do header — não dentro de uma seção. */
  componente_tema?: ComponenteTemaVariante;
  frase_sintese: string;
  /** Versículo-base citado por extenso, em destaque isolado, entre a frase-síntese e o índice. Distinto de metadados.texto_base (só a referência curta). */
  versiculo_ancora?: VersiculoAncora;
  /** Anúncio de encerramento de culto sobre a próxima série — não é conteúdo da pregação em si, renderiza como aviso ao final da leitura. */
  aviso_proxima_serie?: AvisoProximaSerie;
}

export interface MapaPonto {
  id: string;
  numero: string;
  titulo: string;
  /** Ponto anunciado mas não desenvolvido na pregação (ex: sem tempo hábil) — sem `secoes[]` correspondente; índice mostra esmaecido, não-clicável. */
  pendente?: boolean;
}

export interface BlocoParagrafo {
  tipo: 'paragrafo';
  texto: string;
}

export interface BlocoVersiculo {
  tipo: 'versiculo';
  referencia: string;
  texto: string;
}

export interface BlocoCallout {
  tipo: 'callout';
  texto: string;
}

export interface BlocoFraseChave {
  tipo: 'frase_chave';
  texto: string;
}

export interface BlocoLista {
  tipo: 'lista';
  itens: string[];
}

export interface BlocoSubtitulo {
  tipo: 'subtitulo';
  texto: string;
}

export interface BlocoCitacao {
  tipo: 'citacao';
  autor: string;
  texto: string;
  fidelidade?: string;
}

export interface BlocoGlossario {
  tipo: 'glossario';
  termo: string;
  etimologia: string;
  significado_no_texto: string;
  uso_indevido?: string;
}

export interface BlocoPergunta {
  tipo: 'pergunta';
  texto: string;
}

export interface BlocoResposta {
  tipo: 'resposta';
  texto: string;
}

export interface DadosStage {
  label: string;
  frase: string;
  subtitulo?: string;
}

export interface DadosDiagnostico {
  label: string;
  itens: string[];
}

export interface DadosAntidoto {
  label: string;
  texto: string;
}

export interface DadosVersusLado {
  label: string;
  citacao: string;
}

export interface DadosVersus {
  lado_a: DadosVersusLado;
  lado_b: DadosVersusLado;
}

export interface DadosContrasteLado {
  label: string;
  titulo: string;
  texto: string;
}

export interface DadosContraste {
  lado_a: DadosContrasteLado;
  lado_b: DadosContrasteLado;
}

export interface DadosAnalogia {
  label: string;
  corpo: string[];
  conclusao: string;
}

export interface DadosBanhoList {
  itens: string[];
}

export interface DadosHumor {
  texto: string;
}

export interface DadosLabelBoxCampo {
  campo: string;
  valor: string;
}

export interface DadosLabelBox {
  titulo: string;
  campos: DadosLabelBoxCampo[];
}

export interface DadosDuplaGridItem {
  num: string;
  nome: string;
  texto: string;
}

export interface DadosDuplaGrid {
  itens: DadosDuplaGridItem[];
}

export interface DadosTimelineItem {
  icon: string;
  titulo: string;
  desc: string;
}

export interface DadosTimeline {
  itens: DadosTimelineItem[];
}

export type ComponenteTemaVariante =
  | { variante: 'stage'; dados: DadosStage }
  | { variante: 'diagnostico'; dados: DadosDiagnostico }
  | { variante: 'antidoto'; dados: DadosAntidoto }
  | { variante: 'versus'; dados: DadosVersus }
  | { variante: 'contraste'; dados: DadosContraste }
  | { variante: 'analogia'; dados: DadosAnalogia }
  | { variante: 'banho_list'; dados: DadosBanhoList }
  | { variante: 'humor'; dados: DadosHumor }
  | { variante: 'label_box'; dados: DadosLabelBox }
  | { variante: 'duplice_grid'; dados: DadosDuplaGrid }
  | { variante: 'timeline'; dados: DadosTimeline }
  // variantes exclusivas de tema ainda não implementadas na plataforma
  // (verb_block) caem aqui e são ignoradas com segurança pelo
  // ComponenteTemaRenderer — nunca quebram a renderização. razoes_grid e
  // poeiras_grid foram retiradas em 2026-11-09 (validador rejeita; usar timeline).
  | { variante: string; dados: unknown };

export type BlocoComponenteTema = { tipo: 'componente_tema' } & ComponenteTemaVariante;

export type Bloco =
  | BlocoParagrafo
  | BlocoVersiculo
  | BlocoCallout
  | BlocoFraseChave
  | BlocoLista
  | BlocoSubtitulo
  | BlocoCitacao
  | BlocoGlossario
  | BlocoPergunta
  | BlocoResposta
  | BlocoComponenteTema
  | BlocoDiagrama;

/**
 * Painel visual (ex: telão da pregação) redesenhado em SVG, exibido recolhido
 * por padrão. O texto do painel também precisa existir no corpo (ex: timeline):
 * o SVG não é pesquisável nem anotável. Ver docs/geracao-pregacao.md.
 */
export interface BlocoDiagrama {
  tipo: 'diagrama';
  /** Rótulo do botão recolhido. */
  titulo: string;
  /** Texto alternativo (leitor de tela): descreve o painel em uma frase. */
  descricao: string;
  /** Padrão true (começa recolhido). */
  colapsado?: boolean;
  /** Um `<svg>` completo com viewBox, só elementos/atributos da allowlist de validarPregacao.ts. */
  svg: string;
}

export interface Anotacao {
  autor: string;
  texto: string;
}

export interface Secao {
  id: string;
  numero: string;
  titulo: string;
  sec_eyebrow?: string;
  referencias?: string;
  corpo: Bloco[];
  anotacoes?: Anotacao[];
}

export interface ResumoItem {
  ponto: string;
  versiculo_ancora?: string;
}

/**
 * Versão enxuta da pregação inteira (frase-tema + poucos pontos + versículo-chave),
 * para membros que acham o texto completo longo demais. Distinto de `resumo_final`
 * (recapitulação linha-a-linha de cada seção, lido *depois* da leitura completa) —
 * este é pensado como substituto de leitura, acessível *antes*, sem passar pelas seções.
 */
export interface ResumoCurto {
  frase_tema: string;
  pontos: string[];
  versiculo_chave: VersiculoAncora;
}

// Adicione esta interface (pode ser perto de ResumoCurto)
export interface ResumoLider {
  frase_tema: string;
  pontos: Array<{
    numero: number;
    titulo: string;
    resumo: string;
    frase_chave: string;
  }>;
  versiculo_chave?: { referencia: string; texto: string };
}

// Anotação de referência - Dentro da interface principal do conteúdo da pregação (onde já existe resumo_curto):
export interface ConteudoPregacao {
  resumo_curto?: ResumoCurto;
  resumo_lider?: ResumoLider;
  // ...
}

export interface MerchItem {
  icone: string;
  titulo: string;
  descricao: string;
}

export interface MerchSectionData {
  titulo?: string;
  itens: MerchItem[];
}

export interface NotaLacuna {
  secao_id: string;
  texto: string;
}

export interface CelulaBoxData {
  anotado_por?: string;
  compartilhado_por?: string;
  sugestao_uso?: string;
}

export interface PregacaoConteudo {
  metadados: Metadados;
  banner_intro?: BannerIntro;
  mapa_pontos: MapaPonto[];
  secoes: Secao[];
  resumo_final?: ResumoItem[];
  resumo_curto?: ResumoCurto;
  resumo_lider?: ResumoLider;
  merch_section?: MerchSectionData | null;
  /** Nota de rodapé do Estilo #3 (quem anotou, quem compartilha, sugestão de uso) — não confundir com banner_intro.contextualizacao (abertura). */
  celula_box?: CelulaBoxData | null;
  nota_lacuna?: NotaLacuna[];
}

// Linha da tabela `pregacoes` no Supabase.
export interface PregacaoRow {
  id: string;
  serie: string | null;
  capitulo: string | null;
  tema: string;
  data: string | null;
  pregador: string | null;
  texto_base: string | null;
  modo_origem: 'A' | 'B' | null;
  conteudo: PregacaoConteudo;
  /** Nome do .json em content/pregacoes/ (migração 0002) — chave do upsert do seed. */
  arquivo_origem?: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Linha da lista resumida (`GET /api/pregacoes?resumo=1`): só o que os cartões da
 * Biblioteca e a página inicial usam. O `conteudo` completo (corpo, seções,
 * resumos) pesa ~840 KB para 28 pregações; o resumo, ~27 KB. Uma `PregacaoRow`
 * completa é aceita onde se pede um `PregacaoResumo`.
 */
export interface PregacaoResumo extends Omit<PregacaoRow, 'conteudo'> {
  conteudo: {
    metadados: Pick<Metadados, 'data' | 'tema_override'>;
    banner_intro?: Pick<BannerIntro, 'frase_sintese'>;
  };
}

// Tipos do schema de conteúdo de quebra-gelos/utilitários — espelha
// docs/projeto-celula.md §5-§6 e docs/spec-privacidade-sorteio.md.

export type UtilitarioTipo =
  | 'sorteio_atribuicao'
  | 'sorteio_papel'
  | 'cronometro'
  | 'sorteio_pergunta';

/**
 * Utilitário embutido inline na regra de um quebra-gelo. Item [0] do array vira
 * o CTA grande da tela de Detalhe; um item adicional (caso "Artista Impostor",
 * que usa 2 utilitários) vira só uma legenda "Depois: X", não clicável — ver
 * docs/mock-aprovado-v2.html (bloco de CTA da tela de detalhe).
 */
export interface UtilitarioInlineRef {
  utilitario_tipo: UtilitarioTipo;
  rotulo_acao: string;
  eyebrow?: string;
  /**
   * Só para utilitario_tipo === 'sorteio_papel' — lista de papéis com
   * quantidade explícita (ex: [{nome:"Detetive",quantidade:1},{nome:"Cidadão",quantidade:3}]).
   * A soma das quantidades precisa bater com o total de participantes no
   * momento do sorteio (validado em runtime, não aqui) — docs/spec-privacidade-sorteio.md
   * § Extensão: papéis múltiplos.
   */
  papeis?: { nome: string; quantidade: number }[];
  /**
   * Só para utilitario_tipo === 'sorteio_pergunta' — perguntas sorteadas sem
   * repetição (histórico em localStorage até o usuário limpar).
   */
  perguntas?: string[];
}

export interface QuebraGeloJogoConteudo {
  icone?: string;
  jogadores?: { min: number; max?: number };
  idade_minima?: number;
  duracao_minutos?: number;
  /** Passos numerados. Ausente => tela de Detalhe renderiza "Detalhes em breve". */
  regras?: string[];
  /** Sugestão de estratégia/jogabilidade, renderizada como callout após as regras — distinta de uma regra que o jogo exige. */
  dica?: string;
  utilitarios_inline?: UtilitarioInlineRef[];
  /**
   * Caminho da versão multiplayer via QR code (V2), se este jogo tiver uma
   * (`/v2/quem-sou-eu`, `/v2/artista-impostor`, `/v2/spicy`). Vira um botão
   * "Jogar pelo Celular" ao final da tela de Detalhe, opção adicional que
   * coexiste com `utilitarios_inline` (V1) — não substitui.
   */
  jogar_pelo_celular?: string;
}

/** conteudo das linhas tipo='utilitario' — as 3 ferramentas em si, aba Utilitários. */
export interface UtilitarioCatalogoConteudo {
  icone?: string;
  utilitario_tipo: UtilitarioTipo;
  descricao_curta?: string;
}

export type QuebraGeloConteudo = QuebraGeloJogoConteudo | UtilitarioCatalogoConteudo;

// Linha da tabela `quebra_gelos` no Supabase.
export interface QuebraGeloRow {
  id: string;
  nome: string;
  tipo: 'instrucional' | 'utilitario' | 'instrucional_utilitario';
  /** Texto de proveniência/exibição — não lido pela UI para decidir qual widget abrir. */
  utilitario: string | null;
  conteudo: QuebraGeloConteudo;
  created_at: string;
  updated_at: string;
}
