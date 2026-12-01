import { describe, expect, it } from 'vitest';
import componentes from '../ComponenteTemaRenderer.module.css?raw';
import blocos from '../BlockRenderer.module.css?raw';
import anotacao from '../AnnotationBox.module.css?raw';
import celula from '../CelulaBox.module.css?raw';
import merch from '../MerchSection.module.css?raw';
import leitura from '../../screens/pregacoes/Reading.module.css?raw';

/**
 * O botão "Aa" define `--leitura-escala` no wrapper da Leitura. Todo texto de
 * leitura (inclusive o que está dentro das caixas de `componente_tema`, do
 * banner e das referências) precisa multiplicar o tamanho por ela; px fixo não
 * acompanha. Rótulos em mono/maiúsculas, índice e botões de navegação ficam
 * fixos de propósito (CLAUDE.md, "Escala de fonte").
 */
function tamanhoDe(css: string, seletor: string): string {
  const regra = new RegExp(`^\\.${seletor} \\{([^}]*)\\}`, 'm').exec(css);
  expect(regra, `regra .${seletor} não encontrada`).not.toBeNull();
  const tamanho = /font-size:\s*([^;]+);/.exec(regra![1]);
  expect(tamanho, `.${seletor} sem font-size`).not.toBeNull();
  return tamanho![1];
}

const ESCALAM: Array<[string, string[]]> = [
  ['ComponenteTemaRenderer', ['stageFrase', 'stageSubtitulo', 'diagnosticoItem', 'antidotoTexto', 'versusCitacao', 'contrasteTitulo', 'contrasteTexto', 'analogiaLabel', 'analogiaCorpo', 'banhoTexto', 'humor', 'duplaGridNome', 'duplaGridTexto', 'timelineTitulo', 'timelineDesc', 'labelBoxLinha']],
  ['BlockRenderer', ['paragrafo', 'versiculoTexto', 'callout', 'fraseChave', 'listaItem', 'glossarioTermo', 'glossarioEtimologia', 'glossarioSignificado', 'glossarioUsoIndevido']],
  ['AnnotationBox', ['box']],
  ['CelulaBox', ['texto']],
  ['MerchSection', ['itemDescricao']],
  ['Reading', ['bannerContextualizacao', 'avisoProximaSerie', 'secaoReferencias', 'headerMeta', 'secaoTitulo']],
];
const CSS: Record<string, string> = {
  ComponenteTemaRenderer: componentes,
  BlockRenderer: blocos,
  AnnotationBox: anotacao,
  CelulaBox: celula,
  MerchSection: merch,
  Reading: leitura,
};

describe('texto de leitura acompanha o botão "Aa"', () => {
  for (const [arquivo, seletores] of ESCALAM) {
    it.each(seletores)(`${arquivo}: .%s usa --leitura-escala`, (seletor) => {
      expect(tamanhoDe(CSS[arquivo], seletor)).toContain('--leitura-escala');
    });
  }
});
