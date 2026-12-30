// Orçamento de peso do que o celular baixa para abrir o app (Fase 4).
//
// Mede o grafo INICIAL: o que o index.html pede (script de entrada, modulepreload,
// CSS) mais tudo que esses módulos importam de forma estática. Imports dinâmicos
// (`import("./x.js")`: Lobby dos jogos, painel editorial, PDF) ficam de fora de
// propósito — são o que o code-split existe para tirar do caminho de abertura.
//
// Dois tipos de limite, ambos deterministas (nada de rede nem de navegador):
//   1. peso comprimido (gzip) do JS e do CSS iniciais;
//   2. bibliotecas que NUNCA podem entrar no grafo inicial (jsPDF, html2canvas,
//      Playroom, Clerk, DOMPurify...), por nome do arquivo. (Procurar a marca no
//      código não serve: o `index` cita os chunks lazy pelo nome na lista de
//      dependências do import dinâmico. Uma biblioteca pesada colada no chunk
//      principal estoura o limite de peso do item 1.)
// Lógica pura aqui (testada); a leitura de `dist/` e o relatório ficam em
// scripts/verificar-orcamento.ts.
import { gzipSync } from 'node:zlib';

export interface Orcamento {
  inicial: { jsGzipKB: number; cssGzipKB: number; arquivosJsMax: number };
  /** Trechos de nome de arquivo que não podem aparecer no grafo inicial (sem diferenciar maiúsculas). */
  proibidosPorNome: string[];
}

export interface ArquivoMedido {
  arquivo: string;
  tipo: 'js' | 'css';
  bytes: number;
  gzip: number;
}

export interface Medicao {
  arquivos: ArquivoMedido[];
  jsGzipKB: number;
  cssGzipKB: number;
  jsBytesKB: number;
}

const ATRIBUTO = (tag: string, nome: string) => new RegExp(`${nome}="([^"]+)"`).exec(tag)?.[1];

/** Caminhos (relativos à raiz do site, sem a barra inicial) que o HTML carrega na abertura. */
export function entradasDoHtml(html: string): string[] {
  const achados = new Set<string>();
  for (const tag of html.match(/<(?:script|link)\b[^>]*>/g) ?? []) {
    const rel = ATRIBUTO(tag, 'rel');
    const ehScript = tag.startsWith('<script');
    const ehPreload = rel === 'modulepreload' || rel === 'stylesheet';
    if (!ehScript && !ehPreload) continue;
    const caminho = ATRIBUTO(tag, ehScript ? 'src' : 'href');
    if (caminho && /\.(js|css)$/.test(caminho) && !/^https?:/.test(caminho)) achados.add(caminho.replace(/^\//, ''));
  }
  return [...achados];
}

/** Imports ESTÁTICOS de um módulo (`from"./x.js"` e `import"./x.js"`); dinâmico (`import("...")`) não conta. */
export function importsEstaticos(codigo: string): string[] {
  const achados = new Set<string>();
  for (const m of codigo.matchAll(/(?:\bfrom|\bimport)\s*["']\.\/([^"']+\.js)["']/g)) achados.add(m[1]);
  return [...achados];
}

/** Percorre o grafo inicial. `ler` devolve o conteúdo de um arquivo de dist/ (caminho relativo a dist/). */
export function medirGrafoInicial(html: string, ler: (caminho: string) => string): Medicao {
  const fila = entradasDoHtml(html);
  const vistos = new Set<string>();
  const arquivos: ArquivoMedido[] = [];

  while (fila.length > 0) {
    const caminho = fila.shift() as string;
    if (vistos.has(caminho)) continue;
    vistos.add(caminho);
    const codigo = ler(caminho);
    const tipo = caminho.endsWith('.css') ? 'css' : 'js';
    arquivos.push({ arquivo: caminho, tipo, bytes: Buffer.byteLength(codigo), gzip: gzipSync(codigo).length });
    if (tipo === 'js') {
      // Os imports de um chunk são relativos à pasta dele (assets/).
      const pasta = caminho.includes('/') ? caminho.slice(0, caminho.lastIndexOf('/') + 1) : '';
      for (const i of importsEstaticos(codigo)) fila.push(pasta + i);
    }
  }

  const soma = (tipo: 'js' | 'css', campo: 'gzip' | 'bytes') =>
    arquivos.filter((a) => a.tipo === tipo).reduce((t, a) => t + a[campo], 0) / 1024;
  return { arquivos, jsGzipKB: soma('js', 'gzip'), cssGzipKB: soma('css', 'gzip'), jsBytesKB: soma('js', 'bytes') };
}

/** Lista de violações do orçamento (vazia = dentro). */
export function avaliarOrcamento(m: Medicao, o: Orcamento): string[] {
  const falhas: string[] = [];
  const arquivosJs = m.arquivos.filter((a) => a.tipo === 'js').length;
  if (m.jsGzipKB > o.inicial.jsGzipKB) falhas.push(`JS inicial: ${m.jsGzipKB.toFixed(1)} KB gzip, limite ${o.inicial.jsGzipKB} KB`);
  if (m.cssGzipKB > o.inicial.cssGzipKB) falhas.push(`CSS inicial: ${m.cssGzipKB.toFixed(1)} KB gzip, limite ${o.inicial.cssGzipKB} KB`);
  if (arquivosJs > o.inicial.arquivosJsMax) falhas.push(`Arquivos JS iniciais: ${arquivosJs}, limite ${o.inicial.arquivosJsMax} (cada um é uma requisição na abertura)`);
  for (const a of m.arquivos) {
    for (const nome of o.proibidosPorNome) {
      if (a.arquivo.toLowerCase().includes(nome.toLowerCase())) falhas.push(`"${a.arquivo}" está no carregamento inicial, mas "${nome}" deve ser carregado sob demanda`);
    }
  }
  return falhas;
}
