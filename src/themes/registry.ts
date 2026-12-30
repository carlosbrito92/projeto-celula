import type { Theme } from './types';

const GOOGLE_FONTS_BASE = 'https://fonts.googleapis.com/css2';

// Paletas/tipografia extraídas de docs/estilos-pregacao.md. Ver esse arquivo
// para origem/racional de cada cor — não duplicar decisões editoriais aqui.

export const PADRAO_MINC: Theme = {
  key: 'padrao-minc',
  nome: 'Padrão MINC',
  cores: {
    bg: '#0a0805',
    surface: '#111009',
    surface2: '#1a1610',
    border: '#2a2318',
    text: '#e8e0d4',
    muted: '#8f7f6b', // era #6b5f50 (contraste < 4,5:1)
    accent1: '#e8720c',
    accent2: '#f4b06a',
    'accent-alert': '#f4b06a',
    'accent-dim': '#3d2008',
    'tag-bg': '#1e1008',
  },
  fonteDisplay: {
    family: "'Cormorant Garamond', serif",
    googleFontsUrl: `${GOOGLE_FONTS_BASE}?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap`,
  },
  fonteCorpo: { family: "'Inter', system-ui, sans-serif", googleFontsUrl: '' },
  fonteMono: { family: "'JetBrains Mono', monospace", googleFontsUrl: '' },
  pesoDisplay: 600, // Cormorant Garamond carrega 500/600/700
};

// Aparências para acessibilidade (Fase 3, público 50+): o usuário escolhe em
// Ajustes de exibição. Não são "estilos de série": não entram em
// SERIE_PARA_TEMA nem em tema_override, e substituem o tema da série na Leitura
// e nos cartões quando escolhidas (temaParaAparencia). Mesmas fontes do Padrão
// MINC. Contrastes verificados em registry.test.ts: texto e acentos 7:1 no
// alto contraste, 4,5:1 (texto 7:1) no claro, bordas 3:1.
export const PADRAO_MINC_CLARO: Theme = {
  key: 'padrao-minc-claro',
  nome: 'Padrão MINC — claro',
  cores: {
    bg: '#faf7f2',
    surface: '#ffffff',
    surface2: '#f1ebe1',
    border: '#8a7f6d',
    text: '#1c1812',
    muted: '#5a5040',
    accent1: '#a8400a',
    accent2: '#7a4a00',
    'accent-alert': '#b3261e',
    'accent-dim': '#fbe3cf',
    'tag-bg': '#f6dfcb',
  },
  fonteDisplay: PADRAO_MINC.fonteDisplay,
  fonteCorpo: PADRAO_MINC.fonteCorpo,
  fonteMono: PADRAO_MINC.fonteMono,
  pesoDisplay: PADRAO_MINC.pesoDisplay,
};

export const PADRAO_MINC_CONTRASTE: Theme = {
  key: 'padrao-minc-contraste',
  nome: 'Padrão MINC — alto contraste',
  cores: {
    bg: '#000000',
    surface: '#0d0d0d',
    surface2: '#1a1a1a',
    border: '#9a9a9a',
    text: '#ffffff',
    muted: '#d4d4d4',
    accent1: '#ffd60a',
    accent2: '#7ee1ff',
    'accent-alert': '#ff9a90',
    'accent-dim': '#3a3000',
    'tag-bg': '#2a2400',
  },
  fonteDisplay: PADRAO_MINC.fonteDisplay,
  fonteCorpo: PADRAO_MINC.fonteCorpo,
  fonteMono: PADRAO_MINC.fonteMono,
  pesoDisplay: PADRAO_MINC.pesoDisplay,
};

export const ESTILO_1_MAIO_SALVACAO: Theme = {
  key: 'estilo-1-maio-salvacao',
  nome: 'Estilo #1 — Maio de Salvação',
  cores: {
    bg: '#0d0610',
    surface: '#160b1a',
    surface2: '#1e1026',
    border: '#2e1a3a',
    text: '#f0eaf8',
    muted: '#8f789d', // era #8a7299 (contraste < 4,5:1)
    accent1: '#b8e86e',
    accent2: '#8ba7f5',
    'accent-alert': '#e8507a',
    'accent-dim': '#2a3a10',
    'tag-bg': '#2a3a10',
  },
  fonteDisplay: {
    family: "'Cormorant Garamond', serif",
    googleFontsUrl: `${GOOGLE_FONTS_BASE}?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=DM+Sans:wght@300;400;500;600&display=swap`,
  },
  fonteCorpo: { family: "'DM Sans', system-ui, sans-serif", googleFontsUrl: '' },
  pesoDisplay: 600, // Cormorant Garamond carrega 400/600/700
};

export const ESTILO_2_RENOVO26: Theme = {
  key: 'estilo-2-renovo26',
  nome: "Estilo #2 — Renovo'26",
  cores: {
    bg: '#080810',
    surface: '#0f0f1a',
    surface2: '#141420',
    border: '#1e1e30',
    text: '#f4f2ff',
    muted: '#7f7d9c', // era #6a6888 (contraste < 4,5:1)
    accent1: '#3dd68c',
    accent2: '#f03e8a',
    'accent-alert': '#f5743a',
    'accent-dim': '#0e2e1e',
    'tag-bg': '#0e2e1e',
  },
  fonteDisplay: {
    family: "'Playfair Display', serif",
    googleFontsUrl: `${GOOGLE_FONTS_BASE}?family=Playfair+Display:ital,wght@0,700;0,900;1,700;1,900&family=Sora:wght@300;400;500;600&display=swap`,
  },
  fonteCorpo: { family: "'Sora', system-ui, sans-serif", googleFontsUrl: '' },
  pesoDisplay: 700, // Playfair Display só carrega 700/900 — 600 não existe
};

export const ESTILO_3_CELULA: Theme = {
  key: 'estilo-3-celula',
  nome: 'Estilo #3 — Célula (Jamais Será em Vão)',
  cores: {
    bg: '#09080a',
    surface: '#110f12',
    surface2: '#18151a',
    border: '#241e28',
    text: '#f0eaf5',
    muted: '#8a7c93', // era #6a5e72 (contraste < 4,5:1)
    accent1: '#f0b84a',
    accent2: '#e8d09a',
    'accent-alert': '#c09ae0',
    'accent-dim': '#2e2208',
    'tag-bg': '#2e2208',
  },
  fonteDisplay: {
    family: "'Lora', serif",
    googleFontsUrl: `${GOOGLE_FONTS_BASE}?family=Lora:ital,wght@0,400;0,600;0,700;1,400;1,600&family=DM+Sans:wght@300;400;500;600&display=swap`,
  },
  fonteCorpo: { family: "'DM Sans', system-ui, sans-serif", googleFontsUrl: '' },
  pesoDisplay: 600, // Lora carrega 400/600/700
};

export const ESTILO_4_IGREJAR: Theme = {
  key: 'estilo-4-igrejar',
  nome: 'Estilo #4 — Igrejar',
  cores: {
    bg: '#080808',
    surface: '#0f0f0f',
    surface2: '#161616',
    border: '#242424',
    text: '#f0f0f0',
    muted: '#818181', // era #5a5a5a (contraste < 4,5:1)
    accent1: '#e84c1e',
    accent2: '#f5825a',
    'accent-alert': '#f5825a',
    'accent-dim': '#2e1008',
    'tag-bg': '#2e1008',
  },
  fonteDisplay: {
    family: "'Barlow Condensed', sans-serif",
    googleFontsUrl: `${GOOGLE_FONTS_BASE}?family=Barlow+Condensed:ital,wght@0,400;0,600;0,700;0,800;1,700;1,800&family=Barlow:wght@300;400;500&display=swap`,
  },
  fonteCorpo: { family: "'Barlow', system-ui, sans-serif", googleFontsUrl: '' },
  pesoDisplay: 700, // Barlow Condensed carrega 400/600/700/800 — 700 casa com o tom "condensado bold" da série
  // "Títulos de seção em maiúsculas + itálico (Barlow Condensed 800)" — docs/estilos-pregacao.md
  secaoTitulo: { peso: 800, maiusculo: true, italico: true },
};

export const ESTILO_5B_RELIGIAO_TOXICA: Theme = {
  key: 'estilo-5b-religiao-toxica',
  nome: 'Estilo #5b — Religião Tóxica',
  cores: {
    bg: '#060806',
    surface: '#0a0f0a',
    surface2: '#0f160f',
    border: '#1c2a1c',
    text: '#e8f5ea',
    muted: '#728472', // era #566356 (contraste < 4,5:1)
    accent1: '#39e87a',
    accent2: '#8ff5b4',
    'accent-alert': '#e84fa8',
    'accent-dim': '#0e2e18',
    'tag-bg': '#0e2e18',
  },
  fonteDisplay: { family: "'Anton', sans-serif", googleFontsUrl: `${GOOGLE_FONTS_BASE}?family=Anton&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap` },
  fonteCorpo: { family: "'IBM Plex Sans', system-ui, sans-serif", googleFontsUrl: '' },
  fonteMono: { family: "'IBM Plex Mono', monospace", googleFontsUrl: '' },
  pesoDisplay: 400, // Anton só existe em peso único (400) — já é extra-bold por desenho
  maiusculoDisplay: true, // "Display: Anton — peso único extra-bold, uppercase" — docs/estilos-pregacao.md
};

export const ESTILO_6_UMA_VEZ_SALVO: Theme = {
  key: 'estilo-6-uma-vez-salvo',
  nome: 'Estilo #6 — Uma Vez Salvo, Salvo Para Sempre',
  cores: {
    bg: '#1c140d',
    surface: '#241a10',
    surface2: '#2c2014',
    border: '#3d2e1c',
    text: '#f0e4d0',
    muted: '#a08769', // era #8a7358 (contraste < 4,5:1)
    accent1: '#9c1c1c', // --seal — só decorativo (borda/fundo), nunca cor de fonte neste tema
    accent2: '#d4544a', // --seal-soft — mesma regra do accent1
    'accent-alert': '#d4544a', // sem cor de alerta própria documentada — reusa seal-soft
    'accent-dim': '#3a1210', // --seal-dim
    'tag-bg': 'rgba(156,28,28,.10)', // --seal-glow, fundo do badge de série
  },
  // Sóbria (IBM Plex Sans) — usada em tudo que NÃO é o header h1 (índice,
  // títulos de seção, badges, CTAs etc). O brush (Kalam) fica isolado em
  // fonteH1, exclusivo do h1 — ver docs/estilos-pregacao.md.
  fonteDisplay: {
    family: "'IBM Plex Sans', system-ui, sans-serif",
    // Combinado (Kalam+Courier Prime+IBM Plex Sans) fica aqui de propósito:
    // é o único useGoogleFont() que injeta o link — fonteH1/fonteCorpo/
    // fonteMono abaixo reusam esse carregamento com googleFontsUrl vazio,
    // mesmo padrão já usado antes pra fonteMono.
    googleFontsUrl: `${GOOGLE_FONTS_BASE}?family=Kalam:wght@700&family=Courier+Prime:wght@400;700&family=IBM+Plex+Sans:wght@300;400;500;600&display=swap`,
  },
  fonteH1: { family: "'Kalam', cursive", googleFontsUrl: '' },
  fonteCorpo: { family: "'IBM Plex Sans', system-ui, sans-serif", googleFontsUrl: '' },
  fonteMono: { family: "'Courier Prime', monospace", googleFontsUrl: '' }, // datilografada, etiqueta/prova
  pesoDisplay: 600, // peso de destaque da IBM Plex Sans sóbria (carregada: 300;400;500;600)
  pesoH1: 700, // Kalam só carrega 700
};

// Primeiro tema claro: a arte da série é um céu azul-claro com lamparina de
// cobre, trombeta e nuvens de pôr do sol (docs/estilos-pregacao.md § Estilo #7).
export const ESTILO_7_MARANATA: Theme = {
  key: 'estilo-7-maranata',
  nome: 'Estilo #7 — Maranata',
  cores: {
    bg: '#dcebf3', // céu do telão, mais claro para leitura longa
    surface: '#e9f3f8',
    surface2: '#f4f9fc',
    border: '#b4cfdc',
    text: '#26291d', // oliva quase preto do lettering "Maranata"
    muted: '#56646a',
    accent1: '#a3431c', // cobre da lamparina
    accent2: '#57552a', // oliva do lettering
    'accent-alert': '#b93a14', // coração vermelho-alaranjado do slide do título
    'accent-dim': '#efd4c2', // pêssego das nuvens
    'tag-bg': '#f1dccd', // pêssego sólido: transparente sobre o azul ficava cinza
  },
  fonteDisplay: {
    family: "'Gloock', Georgia, serif", // serifa de alto contraste e condensada, como o lettering
    googleFontsUrl: `${GOOGLE_FONTS_BASE}?family=Gloock&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap`,
  },
  fonteCorpo: { family: "'Inter', system-ui, sans-serif", googleFontsUrl: '' },
  fonteMono: { family: "'JetBrains Mono', monospace", googleFontsUrl: '' },
  pesoDisplay: 400, // Gloock só existe em 400
};

// Tema escuro da mensagem avulsa "Vença a Ansiedade": preto, branco e vermelho
// (docs/estilos-pregacao.md § Estilo #8). O vermelho #e10600 só dá 3,7:1 sobre o
// fundo, então fica em `corDecorativa` (filetes) e o destaque de texto é branco.
export const ESTILO_8_VENCA_ANSIEDADE: Theme = {
  key: 'estilo-8-venca-a-ansiedade',
  nome: 'Estilo #8 — Vença a Ansiedade',
  cores: {
    bg: '#161313',
    surface: '#1e1a1a',
    surface2: '#282323',
    border: '#3f3838',
    text: '#f5f2f2',
    muted: '#aea6a6',
    accent1: '#ffffff', // destaque em branco; o vermelho fica só nos elementos decorativos
    accent2: '#d9d3d3',
    'accent-alert': '#ff5a4d',
    'accent-dim': '#3d0d0a',
    'tag-bg': '#2b1210',
  },
  corDecorativa: '#e10600',
  fonteDisplay: {
    family: "'Space Mono', ui-monospace, monospace",
    googleFontsUrl: `${GOOGLE_FONTS_BASE}?family=Space+Mono:wght@400;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap`,
  },
  fonteCorpo: { family: "'Inter', system-ui, sans-serif", googleFontsUrl: '' },
  fonteMono: { family: "'JetBrains Mono', monospace", googleFontsUrl: '' },
  pesoDisplay: 700,
};

// Tema claro da mensagem avulsa "Como Discernir as Circunstâncias da Vida":
// aquarela sobre papel branco, azul como acento (docs/estilos-pregacao.md
// § Estilo #9). RASCUNHO: hex estimados da descrição da arte, não amostrados.
export const ESTILO_9_CIRCUNSTANCIAS: Theme = {
  key: 'estilo-9-circunstancias-da-vida',
  nome: 'Estilo #9 — Circunstâncias da Vida',
  cores: {
    bg: '#fbfaf7',
    surface: '#ffffff',
    surface2: '#f3f0ea',
    border: '#e2ddd3',
    text: '#1f2430',
    muted: '#5b6070',
    accent1: '#2a5f9e',
    accent2: '#b8322a', // vermelho da faixa, para rótulos secundários
    'accent-alert': '#b8322a',
    'accent-dim': '#e8eef6',
    'tag-bg': '#e8eef6',
  },
  fonteDisplay: {
    family: "'Playfair Display', Georgia, serif",
    googleFontsUrl: `${GOOGLE_FONTS_BASE}?family=Playfair+Display:wght@500;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap`,
  },
  fonteCorpo: { family: "'Inter', system-ui, sans-serif", googleFontsUrl: '' },
  fonteMono: { family: "'JetBrains Mono', monospace", googleFontsUrl: '' },
  pesoDisplay: 700,
};

export const THEMES: Record<string, Theme> = {
  [PADRAO_MINC.key]: PADRAO_MINC,
  [ESTILO_1_MAIO_SALVACAO.key]: ESTILO_1_MAIO_SALVACAO,
  [ESTILO_2_RENOVO26.key]: ESTILO_2_RENOVO26,
  [ESTILO_3_CELULA.key]: ESTILO_3_CELULA,
  [ESTILO_4_IGREJAR.key]: ESTILO_4_IGREJAR,
  [ESTILO_5B_RELIGIAO_TOXICA.key]: ESTILO_5B_RELIGIAO_TOXICA,
  [ESTILO_6_UMA_VEZ_SALVO.key]: ESTILO_6_UMA_VEZ_SALVO,
  [ESTILO_7_MARANATA.key]: ESTILO_7_MARANATA,
  [ESTILO_8_VENCA_ANSIEDADE.key]: ESTILO_8_VENCA_ANSIEDADE,
  [ESTILO_9_CIRCUNSTANCIAS.key]: ESTILO_9_CIRCUNSTANCIAS,
  [PADRAO_MINC_CLARO.key]: PADRAO_MINC_CLARO,
  [PADRAO_MINC_CONTRASTE.key]: PADRAO_MINC_CONTRASTE,
};

// Mapeamento Série -> tema (docs/estilos-pregacao.md). Séries sem entrada
// aqui — incluindo "Avulsa" e qualquer série futura sem tema próprio
// registrado — caem no fallback Padrão MINC.
const SERIE_PARA_TEMA: Record<string, string> = {
  'Religião Tóxica': ESTILO_5B_RELIGIAO_TOXICA.key,
  Igrejar: ESTILO_4_IGREJAR.key,
  'Maio de Salvação': ESTILO_1_MAIO_SALVACAO.key,
  "Renovo'26": ESTILO_2_RENOVO26.key,
  'Uma Vez Salvo, Salvo Para Sempre': ESTILO_6_UMA_VEZ_SALVO.key,
  Maranata: ESTILO_7_MARANATA.key,
};

// Chaves curtas aceitas em metadados.tema_override (docs/estilos-pregacao.md
// § Resolução de tema) — para pregações "Avulsa" que precisam de um tema
// registrado sem ter uma série própria (ex: resumos de célula → Estilo #3).
const TEMA_OVERRIDE_PARA_CHAVE: Record<string, string> = {
  'Padrão MINC': PADRAO_MINC.key,
  'Estilo #1': ESTILO_1_MAIO_SALVACAO.key,
  'Estilo #2': ESTILO_2_RENOVO26.key,
  'Estilo #3': ESTILO_3_CELULA.key,
  'Estilo #4': ESTILO_4_IGREJAR.key,
  'Estilo #5b': ESTILO_5B_RELIGIAO_TOXICA.key,
  'Estilo #6': ESTILO_6_UMA_VEZ_SALVO.key,
  'Estilo #7': ESTILO_7_MARANATA.key,
  'Estilo #8': ESTILO_8_VENCA_ANSIEDADE.key,
  'Estilo #9': ESTILO_9_CIRCUNSTANCIAS.key,
};

/** Séries que já têm tema visual próprio (sugestões no editor do Painel Editorial). */
export const SERIES_COM_TEMA: readonly string[] = Object.keys(SERIE_PARA_TEMA);

/** Valores aceitos em metadados.tema_override, com o nome legível do tema. */
export const OPCOES_TEMA_OVERRIDE: readonly { valor: string; nome: string }[] = Object.entries(TEMA_OVERRIDE_PARA_CHAVE).map(
  ([valor, chave]) => ({ valor, nome: THEMES[chave].nome }),
);

export function resolveTema(
  serie: string | null | undefined,
  temaOverride?: string | null,
): Theme {
  if (temaOverride) {
    const overrideKey = TEMA_OVERRIDE_PARA_CHAVE[temaOverride];
    if (overrideKey && THEMES[overrideKey]) return THEMES[overrideKey];
  }
  if (!serie) return PADRAO_MINC;
  const key = SERIE_PARA_TEMA[serie];
  return (key && THEMES[key]) || PADRAO_MINC;
}

/**
 * Tema a exibir dado o tema "de origem" (casca do app = Padrão MINC; Leitura e
 * cartões = tema da série) e a aparência escolhida. Escura mantém o de origem; clara e alto
 * contraste o substituem por uma paleta neutra verificada por contraste — as cores
 * das séries foram desenhadas para fundo escuro e algumas não passam 4,5:1 no claro.
 */
export function temaParaAparencia(origem: Theme, aparencia: 'escura' | 'clara' | 'contraste'): Theme {
  if (aparencia === 'clara') return PADRAO_MINC_CLARO;
  if (aparencia === 'contraste') return PADRAO_MINC_CONTRASTE;
  return origem;
}
