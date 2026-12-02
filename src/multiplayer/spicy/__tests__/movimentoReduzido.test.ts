import { describe, expect, it } from 'vitest';
import css from '../Participante.module.css?raw';

// jsdom não aplica media queries: lê o CSS bruto, como escalaFonte.test.ts.
describe('barra "Entrando na sala" com prefers-reduced-motion', () => {
  it('para a animação infinita quando a pessoa pede menos movimento', () => {
    const bloco = css.match(/@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*?\n\})\s*\n/);
    expect(bloco).not.toBeNull();
    expect(bloco![1]).toMatch(/\.barraProgressoPreenchida/);
    expect(bloco![1]).toMatch(/animation:\s*none/);
  });
});
