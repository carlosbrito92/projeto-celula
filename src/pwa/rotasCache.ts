// Quais requisições o service worker guarda para uso offline.
//
// Só a LEITURA de conteúdo editorial (/api/pregacoes e /api/quebra-gelos, lista
// e item). Nada de /api/editorial (rascunhos, publicação, token): são dados de
// pessoa e não podem ficar em cache compartilhado. A origem não importa: na web
// a API é a mesma origem, no Capacitor é o domínio da Vercel (CORS `*`, então a
// resposta é legível e cacheável).
//
// A função é serializada para dentro do sw.js (workbox usa `toString()`), então
// precisa ser autocontida: nada de variável de módulo, import ou constante
// externa dentro do corpo.
export function ehRotaDeConteudo({ url, request }: { url: URL; request: Request }): boolean {
  return request.method === 'GET' && /^\/api\/(pregacoes|quebra-gelos)(\/[0-9a-f-]+)?\/?$/i.test(url.pathname);
}
