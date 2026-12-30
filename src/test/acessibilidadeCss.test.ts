import { describe, expect, it } from 'vitest';

// jsdom não aplica CSS: lê o CSS bruto, como escalaFonte.test.ts.
// Pisos: nada abaixo de 12px (era 11px até 2026-12-30, quando a revisão para o
// público 50+ subiu o piso dos rótulos em mono/maiúsculas); alvos de toque de 44px.
const arquivos = import.meta.glob('/src/**/*.css', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>;

describe('CSS acessível', () => {
  it('carrega os CSS do projeto', () => {
    expect(Object.keys(arquivos).length).toBeGreaterThan(30);
  });

  it('nenhum font-size abaixo de 12px', () => {
    const abaixo: string[] = [];
    for (const [arquivo, css] of Object.entries(arquivos)) {
      for (const m of css.matchAll(/font-size:\s*(?:calc\()?(\d+(?:\.\d+)?)px/g)) {
        if (parseFloat(m[1]) < 12) abaixo.push(`${arquivo}: ${m[0]}`);
      }
    }
    expect(abaixo).toEqual([]);
  });

  it('alvos de toque da navegação têm 44px (chips, pílulas, links de ícone, setas da Leitura)', () => {
    const regras: Array<[string, string, RegExp]> = [
      ['/src/screens/pregacoes/Library.module.css', '.chip', /min-height:\s*44px/],
      ['/src/screens/pregacoes/Library.module.css', '.editorial', /min-height:\s*44px[\s\S]*?min-width:\s*44px|min-width:\s*44px[\s\S]*?min-height:\s*44px/],
      ['/src/screens/quebraGelos/Catalogo.module.css', '.pill', /min-height:\s*44px/],
      ['/src/screens/pregacoes/Reading.module.css', '.navBotao', /width:\s*44px[\s\S]*?height:\s*44px/],
    ];
    const falhas = regras.filter(([arquivo, seletor, esperado]) => {
      const css = arquivos[arquivo] ?? '';
      const bloco = css.match(new RegExp(`(^|\\n)\\${seletor}\\s*\\{([^}]*)\\}`))?.[2] ?? '';
      return !esperado.test(bloco);
    });
    expect(falhas.map(([a, s]) => `${a} ${s}`)).toEqual([]);
  });

  it('todo font-size em px multiplica por --escala-texto (ajuste de tamanho do texto do app inteiro)', () => {
    const soltos: string[] = [];
    for (const [arquivo, css] of Object.entries(arquivos)) {
      for (const m of css.matchAll(/font-size:\s*([^;]+);/g)) {
        if (/\d+(?:\.\d+)?px/.test(m[1]) && !m[1].includes('--escala-texto')) soltos.push(`${arquivo}: ${m[0]}`);
      }
    }
    expect(soltos).toEqual([]);
  });

  it('nenhum campo remove o contorno de foco sem substituto', () => {
    const sem = Object.entries(arquivos)
      .filter(([, css]) => /outline:\s*(none|0)\b/.test(css))
      .map(([arquivo]) => arquivo);
    expect(sem).toEqual([]);
  });
});
