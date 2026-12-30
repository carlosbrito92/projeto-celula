import type { VercelResponse } from '@vercel/node';

/**
 * Cabeçalho de cache das rotas de leitura de conteúdo editorial (pregações,
 * quebra-gelos). O conteúdo só muda em deploy/seed, então a CDN da Vercel pode
 * servir a cópia por 60s e, vencida, ainda entregar a antiga por até 1 dia
 * enquanto busca a nova em segundo plano (`stale-while-revalidate`): a leitura
 * deixa de bater no banco a cada abertura. O navegador segue revalidando
 * (`max-age=0`) — quem guarda a cópia para uso offline é o service worker.
 * Só para respostas 200; erro nunca é cacheado. Nunca usar nas rotas editoriais.
 */
export const CACHE_CONTEUDO = 'public, max-age=0, s-maxage=60, stale-while-revalidate=86400';

export function setCacheConteudo(res: VercelResponse): void {
  res.setHeader('Cache-Control', CACHE_CONTEUDO);
}
