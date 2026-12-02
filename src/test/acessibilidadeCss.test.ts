import { describe, expect, it } from 'vitest';

// jsdom não aplica CSS: lê o CSS bruto, como escalaFonte.test.ts.
// Pisos decididos em 2026-12-02 (revisão de design): nada abaixo de 11px
// (rótulos em mono/maiúsculas); texto que se lê fica em 12px ou mais.
const arquivos = import.meta.glob('/src/**/*.css', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>;

describe('CSS acessível', () => {
  it('carrega os CSS do projeto', () => {
    expect(Object.keys(arquivos).length).toBeGreaterThan(30);
  });

  it('nenhum font-size abaixo de 11px', () => {
    const abaixo: string[] = [];
    for (const [arquivo, css] of Object.entries(arquivos)) {
      for (const m of css.matchAll(/font-size:\s*(?:calc\()?(\d+(?:\.\d+)?)px/g)) {
        if (parseFloat(m[1]) < 11) abaixo.push(`${arquivo}: ${m[0]}`);
      }
    }
    expect(abaixo).toEqual([]);
  });

  it('nenhum campo remove o contorno de foco sem substituto', () => {
    const sem = Object.entries(arquivos)
      .filter(([, css]) => /outline:\s*(none|0)\b/.test(css))
      .map(([arquivo]) => arquivo);
    expect(sem).toEqual([]);
  });
});
