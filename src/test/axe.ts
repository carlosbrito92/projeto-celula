import axe from 'axe-core';

/**
 * Roda o axe-core no documento do jsdom e devolve as violações em texto legível
 * (vazio = sem violações). O jsdom não calcula layout nem cores, então
 * `color-contrast` fica de fora aqui: o contraste é coberto por
 * src/themes/__tests__/registry.test.ts (por paleta) e verificado no navegador
 * real (ver CLAUDE.md, "Acessibilidade para o público 50+").
 */
export async function violacoesAxe(contexto: Element | Document = document): Promise<string[]> {
  const resultado = await axe.run(contexto, {
    runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'],
    rules: { 'color-contrast': { enabled: false } },
  });
  return resultado.violations.map(
    (v) => `${v.id} (${v.impact}): ${v.help} — ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`,
  );
}
