import { describe, expect, it } from 'vitest';
import css from '../Editor.module.css?raw';

// jsdom não tem layout: lê o CSS bruto, como acessibilidadeCss.test.ts.
const regra = (seletor: string) => {
  const m = css.match(new RegExp(`(?:^|\\n)${seletor.replace('.', '\\.')} \\{([^}]*)\\}`));
  return m?.[1] ?? '';
};

describe('layout do editor (celular e desktop)', () => {
  it('a barra de ações é sticky na coluna, nunca fixed na janela (cobria o fim do formulário)', () => {
    const barra = regra('.barra');
    expect(barra).toMatch(/position:\s*sticky/);
    expect(barra).not.toMatch(/position:\s*fixed/);
  });

  it('a coluna de edição tem largura de leitura e o wrapper não reserva folga fixa para a barra', () => {
    expect(regra('.principal')).toMatch(/max-width:\s*720px/);
    expect(regra('.wrapper')).not.toMatch(/padding:[^;]*200px/);
  });

  it('o índice vira lateral fixa só de 1100px para cima', () => {
    expect(css).toMatch(/@media \(min-width: 1100px\)[\s\S]*?\.wrapper/);
    expect(regra('.lateral')).toMatch(/position:\s*sticky/);
  });

  it('alvos de toque do editor têm 44px', () => {
    expect(regra('.botaoPrimario,\n.botaoSecundario,\n.botaoPerigo')).toMatch(/min-height:\s*44px/);
    expect(css).toMatch(/\.botoesIcone button \{[^}]*min-height:\s*44px/);
    expect(regra('.voltar')).toMatch(/min-height:\s*44px/);
  });
});
