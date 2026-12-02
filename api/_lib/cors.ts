import type { VercelResponse } from '@vercel/node';

/**
 * Origem liberada (`*`) em toda rota: o app roda empacotado via Capacitor
 * (WebView nunca é servido do domínio Vercel) e via PWA/browser.
 *
 * Rotas de leitura: dado público, sem downside. Rota editorial (POST): `*`
 * também é seguro porque a autenticação é um header explícito
 * (Authorization: Bearer com o token de sessão do Clerk), não cookie —
 * nenhum site de terceiro consegue agir em nome do líder sem ter o token.
 */
export function setCors(
  res: VercelResponse,
  opcoes: { metodos?: string; headers?: string } = {},
): void {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', opcoes.metodos ?? 'GET, OPTIONS');
  if (opcoes.headers) {
    res.setHeader('Access-Control-Allow-Headers', opcoes.headers);
    // Header customizado = preflight OPTIONS antes de cada chamada. Sem cache,
    // cada chamada do painel conta em dobro na regra de rate limit do Firewall (30 req/60s).
    res.setHeader('Access-Control-Max-Age', '600');
  }
}
