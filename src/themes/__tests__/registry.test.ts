import { describe, expect, it } from 'vitest';
import {
  ESTILO_3_CELULA,
  ESTILO_4_IGREJAR,
  ESTILO_5B_RELIGIAO_TOXICA,
  PADRAO_MINC,
  PADRAO_MINC_CLARO,
  PADRAO_MINC_CONTRASTE,
  resolveTema,
  temaParaAparencia,
  THEMES,
} from '../registry';

/**
 * Extrai os pesos (wght) que a googleFontsUrl realmente carrega para uma
 * família. Sem parâmetro wght@ na URL (ex: Anton, que só existe em 400),
 * o navegador só tem o peso default — [400].
 */
function pesosDisponiveis(googleFontsUrl: string, familiaCss: string): number[] {
  const nomeFamilia = familiaCss.split(',')[0].replace(/['"]/g, '').trim().replace(/ /g, '+');
  const marcador = `family=${nomeFamilia}`;
  const inicio = googleFontsUrl.indexOf(marcador);
  if (inicio === -1) return [400];

  const resto = googleFontsUrl.slice(inicio + marcador.length);
  const fim = resto.indexOf('&');
  const segmento = fim === -1 ? resto : resto.slice(0, fim);

  const wghtIndex = segmento.indexOf('wght@');
  if (wghtIndex === -1) return [400];

  return segmento
    .slice(wghtIndex + 'wght@'.length)
    .split(';')
    .map((parte) => Number(parte.includes(',') ? parte.split(',')[1] : parte));
}

describe('resolveTema', () => {
  it('resolve séries conhecidas para seus temas registrados', () => {
    expect(resolveTema('Religião Tóxica')).toBe(ESTILO_5B_RELIGIAO_TOXICA);
    expect(resolveTema('Igrejar')).toBe(ESTILO_4_IGREJAR);
  });

  it('usa Padrão MINC para "Avulsa"', () => {
    expect(resolveTema('Avulsa')).toBe(PADRAO_MINC);
  });

  it('usa Padrão MINC como fallback para série desconhecida', () => {
    expect(resolveTema('Série Que Não Existe')).toBe(PADRAO_MINC);
  });

  it('usa Padrão MINC como fallback para série ausente', () => {
    expect(resolveTema(null)).toBe(PADRAO_MINC);
    expect(resolveTema(undefined)).toBe(PADRAO_MINC);
    expect(resolveTema('')).toBe(PADRAO_MINC);
  });

  it('tema_override tem prioridade sobre a série — caso real: Avulsa + Estilo #3', () => {
    expect(resolveTema('Avulsa', 'Estilo #3')).toBe(ESTILO_3_CELULA);
  });

  it('tema_override também vence quando a série tem tema próprio', () => {
    expect(resolveTema('Igrejar', 'Estilo #3')).toBe(ESTILO_3_CELULA);
  });

  it('tema_override desconhecido/vazio não quebra — cai no fallback normal', () => {
    expect(resolveTema('Religião Tóxica', 'Estilo Que Não Existe')).toBe(ESTILO_5B_RELIGIAO_TOXICA);
    expect(resolveTema('Avulsa', null)).toBe(PADRAO_MINC);
    expect(resolveTema('Avulsa', undefined)).toBe(PADRAO_MINC);
  });
});

describe('Estilo #8 — Vença a Ansiedade', () => {
  it('resolve por tema_override em mensagem avulsa', () => {
    expect(resolveTema('Avulsa', 'Estilo #8').key).toBe('estilo-8-venca-a-ansiedade');
  });
  it('accent1 é legível como texto; o framboesa decorativo fica à parte', () => {
    const t = THEMES['estilo-8-venca-a-ansiedade'];
    for (const fundo of ['bg', 'surface', 'surface2'] as const) {
      expect(contraste(t.cores.accent1, t.cores[fundo])).toBeGreaterThanOrEqual(4.5);
    }
    expect(t.corDecorativa).toBe('#e10600');
  });
});

describe('Estilo #9 — Circunstâncias da Vida', () => {
  it('resolve por tema_override em mensagem avulsa', () => {
    expect(resolveTema('Avulsa', 'Estilo #9').key).toBe('estilo-9-circunstancias-da-vida');
  });
  it('accent1 e accent2 passam 4,5:1 como texto sobre bg e surface2', () => {
    const t = THEMES['estilo-9-circunstancias-da-vida'];
    for (const cor of ['accent1', 'accent2', 'text'] as const) {
      for (const fundo of ['bg', 'surface2'] as const) {
        expect(contraste(t.cores[cor], t.cores[fundo]), `${cor} sobre ${fundo}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe('pesoDisplay de cada tema', () => {
  it('é um peso que a fonte de display do tema realmente carrega (evita fallback silencioso de font-family)', () => {
    for (const tema of Object.values(THEMES)) {
      const pesos = pesosDisponiveis(tema.fonteDisplay.googleFontsUrl, tema.fonteDisplay.family);
      expect(pesos, `${tema.nome}: pesoDisplay=${tema.pesoDisplay} não está em [${pesos}]`).toContain(
        tema.pesoDisplay,
      );
    }
  });

  it('secaoTitulo.peso (quando definido) também é um peso realmente carregado', () => {
    for (const tema of Object.values(THEMES)) {
      if (tema.secaoTitulo?.peso === undefined) continue;
      const pesos = pesosDisponiveis(tema.fonteDisplay.googleFontsUrl, tema.fonteDisplay.family);
      expect(
        pesos,
        `${tema.nome}: secaoTitulo.peso=${tema.secaoTitulo.peso} não está em [${pesos}]`,
      ).toContain(tema.secaoTitulo.peso);
    }
  });

  it('pesoH1 (quando definido) também é um peso realmente carregado — fonteH1.googleFontsUrl pode estar vazio (URL combinado fica em fonteDisplay), então checa lá', () => {
    for (const tema of Object.values(THEMES)) {
      if (!tema.fonteH1 || tema.pesoH1 === undefined) continue;
      const urlComFonte = tema.fonteH1.googleFontsUrl || tema.fonteDisplay.googleFontsUrl;
      const pesos = pesosDisponiveis(urlComFonte, tema.fonteH1.family);
      expect(pesos, `${tema.nome}: pesoH1=${tema.pesoH1} não está em [${pesos}]`).toContain(
        tema.pesoH1,
      );
    }
  });
});

describe('tratamento de maiúsculas/itálico por tema (docs/estilos-pregacao.md)', () => {
  it('Estilo #5b (Anton) é maiúsculo no display — "peso único extra-bold, uppercase"', () => {
    expect(ESTILO_5B_RELIGIAO_TOXICA.maiusculoDisplay).toBe(true);
  });

  it('Estilo #4 (Igrejar) tem títulos de seção maiúsculos + itálico em peso 800, sem afetar o restante do display', () => {
    expect(ESTILO_4_IGREJAR.maiusculoDisplay).toBeFalsy();
    expect(ESTILO_4_IGREJAR.secaoTitulo).toEqual({ peso: 800, maiusculo: true, italico: true });
  });

  it('demais temas não forçam maiúsculas', () => {
    expect(PADRAO_MINC.maiusculoDisplay).toBeFalsy();
    expect(ESTILO_3_CELULA.maiusculoDisplay).toBeFalsy();
  });
});

// WCAG 1.4.3: texto normal precisa de 4,5:1. `--muted` é o texto secundário do
// app (metadados, rótulos de 10 a 12px) e aparece sobre `bg`, `surface` e
// `surface2` — os três contam. Padrão MINC, #2, #3, #4, #5b e #6 estavam
// abaixo (2,6 a 4,3) até 2026-12-01.
function luminancia(hex: string): number {
  const canais = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = canais.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a: string, b: string): number {
  const [maior, menor] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (maior + 0.05) / (menor + 0.05);
}

describe('contraste do texto secundário (--muted)', () => {
  it.each(Object.entries(THEMES))('%s: muted tem pelo menos 4,5:1 em bg, surface e surface2', (_chave, tema) => {
    for (const fundo of ['bg', 'surface', 'surface2'] as const) {
      expect(
        contraste(tema.cores.muted, tema.cores[fundo]),
        `${tema.nome}: muted sobre ${fundo}`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('aparências de acessibilidade (clara e alto contraste)', () => {
  const FUNDOS = ['bg', 'surface', 'surface2'] as const;

  it('alto contraste: texto, secundário e acentos passam 7:1 (AAA) em todos os fundos', () => {
    for (const cor of ['text', 'muted', 'accent1', 'accent2', 'accent-alert'] as const) {
      for (const f of FUNDOS) {
        expect(contraste(PADRAO_MINC_CONTRASTE.cores[cor], PADRAO_MINC_CONTRASTE.cores[f]), `${cor} sobre ${f}`).toBeGreaterThanOrEqual(7);
      }
    }
  });

  it('claro: texto 7:1 e acentos/secundário 4,5:1 em todos os fundos', () => {
    for (const f of FUNDOS) {
      expect(contraste(PADRAO_MINC_CLARO.cores.text, PADRAO_MINC_CLARO.cores[f]), `text sobre ${f}`).toBeGreaterThanOrEqual(7);
      for (const cor of ['muted', 'accent1', 'accent2', 'accent-alert'] as const) {
        expect(contraste(PADRAO_MINC_CLARO.cores[cor], PADRAO_MINC_CLARO.cores[f]), `${cor} sobre ${f}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('bordas visíveis (WCAG 1.4.11, 3:1) sobre bg e surface nas duas aparências', () => {
    for (const t of [PADRAO_MINC_CLARO, PADRAO_MINC_CONTRASTE]) {
      for (const f of ['bg', 'surface'] as const) {
        expect(contraste(t.cores.border, t.cores[f]), `${t.nome}: borda sobre ${f}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('não entram na resolução por série nem por tema_override', () => {
    expect(resolveTema('Maranata').key).not.toMatch(/padrao-minc-(claro|contraste)/);
    expect(resolveTema('Avulsa', 'Padrão MINC')).toBe(PADRAO_MINC);
  });

  it('temaParaAparencia: escura mantém o tema de origem; clara e contraste o substituem', () => {
    expect(temaParaAparencia(ESTILO_3_CELULA, 'escura')).toBe(ESTILO_3_CELULA);
    expect(temaParaAparencia(ESTILO_3_CELULA, 'clara')).toBe(PADRAO_MINC_CLARO);
    expect(temaParaAparencia(ESTILO_3_CELULA, 'contraste')).toBe(PADRAO_MINC_CONTRASTE);
  });
});
