import { describe, expect, it } from 'vitest';
import { avaliarOrcamento, entradasDoHtml, importsEstaticos, medirGrafoInicial, type Orcamento } from '../orcamentoBundle';

const HTML = `<!doctype html><html><head>
<script type="module" crossorigin src="/assets/index-A.js"></script>
<link rel="modulepreload" crossorigin href="/assets/vendor-B.js">
<link rel="stylesheet" crossorigin href="/assets/index-C.css">
<link rel="icon" href="/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=X">
</head><body></body></html>`;

// index importa vendor (estático) e carrega "pesado" só por import dinâmico.
const ARQUIVOS: Record<string, string> = {
  'assets/index-A.js': 'import{a as e}from"./vendor-B.js";import"./runtime-D.js";const m=()=>import("./pesado-E.js");export{m}',
  'assets/vendor-B.js': 'export const a=1;',
  'assets/runtime-D.js': 'export const r=2;',
  'assets/index-C.css': 'body{color:red}',
  'assets/pesado-E.js': 'x'.repeat(5000),
};
const ler = (c: string) => {
  if (!(c in ARQUIVOS)) throw new Error('arquivo inexistente ' + c);
  return ARQUIVOS[c];
};
const ORC: Orcamento = { inicial: { jsGzipKB: 50, cssGzipKB: 10, arquivosJsMax: 5 }, proibidosPorNome: ['pesado'] };

describe('entradasDoHtml', () => {
  it('pega o script de entrada, o modulepreload e o CSS; ignora ícone, preconnect e fontes externas', () => {
    expect(entradasDoHtml(HTML).sort()).toEqual(['assets/index-A.js', 'assets/index-C.css', 'assets/vendor-B.js']);
  });
});

describe('importsEstaticos', () => {
  it('conta import estático e import vazio, não o dinâmico', () => {
    expect(importsEstaticos(ARQUIVOS['assets/index-A.js']).sort()).toEqual(['runtime-D.js', 'vendor-B.js']);
  });
  it('lista de dependências do import dinâmico (strings em array) não conta', () => {
    expect(importsEstaticos('const d=["assets/pesado-E.js","assets/outro.js"];import("./x.js")')).toEqual([]);
  });
});

describe('medirGrafoInicial', () => {
  it('segue os imports estáticos, não visita o lazy e não repete arquivo', () => {
    const m = medirGrafoInicial(HTML, ler);
    expect(m.arquivos.map((a) => a.arquivo).sort()).toEqual(['assets/index-A.js', 'assets/index-C.css', 'assets/runtime-D.js', 'assets/vendor-B.js']);
    expect(m.arquivos.find((a) => a.arquivo.includes('pesado'))).toBeUndefined();
    expect(m.cssGzipKB).toBeGreaterThan(0);
  });
});

describe('avaliarOrcamento', () => {
  it('dentro do orçamento: sem falhas', () => {
    expect(avaliarOrcamento(medirGrafoInicial(HTML, ler), ORC)).toEqual([]);
  });
  it('estouro de peso do JS é apontado com os números', () => {
    const falhas = avaliarOrcamento(medirGrafoInicial(HTML, ler), { ...ORC, inicial: { ...ORC.inicial, jsGzipKB: 0.01 } });
    expect(falhas.join()).toMatch(/JS inicial: .* KB gzip, limite 0\.01 KB/);
  });
  it('estouro de CSS e de quantidade de arquivos', () => {
    const falhas = avaliarOrcamento(medirGrafoInicial(HTML, ler), { ...ORC, inicial: { jsGzipKB: 50, cssGzipKB: 0.001, arquivosJsMax: 2 } });
    expect(falhas.join()).toMatch(/CSS inicial/);
    expect(falhas.join()).toMatch(/Arquivos JS iniciais: 3, limite 2/);
  });
  it('biblioteca proibida no grafo inicial é nomeada', () => {
    const html = HTML.replace('assets/vendor-B.js', 'assets/pesado-E.js');
    const falhas = avaliarOrcamento(medirGrafoInicial(html, ler), ORC);
    expect(falhas.join()).toMatch(/"assets\/pesado-E\.js" está no carregamento inicial, mas "pesado" deve ser carregado sob demanda/);
  });
});
