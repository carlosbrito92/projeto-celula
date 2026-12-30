// Uso: `npm run build && npm run orcamento`. Sai com código 1 se o carregamento
// inicial estourar o orçamento de orcamento.json (ver scripts/orcamentoBundle.ts).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { avaliarOrcamento, medirGrafoInicial, type Orcamento } from './orcamentoBundle.ts';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(raiz, 'dist');
const orcamento = JSON.parse(readFileSync(path.join(raiz, 'orcamento.json'), 'utf-8')) as Orcamento;

let html: string;
try {
  html = readFileSync(path.join(dist, 'index.html'), 'utf-8');
} catch {
  console.error('dist/index.html não existe. Rode `npm run build` antes.');
  process.exit(1);
}

const medicao = medirGrafoInicial(html, (caminho) => readFileSync(path.join(dist, caminho), 'utf-8'));
console.log('Carregamento inicial (abrir o app):');
for (const a of [...medicao.arquivos].sort((x, y) => y.gzip - x.gzip)) {
  console.log(`  ${(a.gzip / 1024).toFixed(1).padStart(6)} KB gzip  ${a.arquivo}`);
}
console.log(
  `Total: JS ${medicao.jsGzipKB.toFixed(1)} KB (limite ${orcamento.inicial.jsGzipKB}), CSS ${medicao.cssGzipKB.toFixed(1)} KB (limite ${orcamento.inicial.cssGzipKB})`,
);

const falhas = avaliarOrcamento(medicao, orcamento);
if (falhas.length > 0) {
  console.error('\nOrçamento estourado:');
  for (const f of falhas) console.error(`  ✖ ${f}`);
  console.error('\nSe o aumento é intencional, ajuste orcamento.json no mesmo PR e explique no corpo do PR.');
  process.exit(1);
}
console.log('Dentro do orçamento.');
