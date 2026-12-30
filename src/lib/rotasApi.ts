// Rotas de leitura que o app busca E que o modo offline guarda. Uma só fonte:
// as telas de catálogo, o plano B de `apiGetItem` e o download do catálogo
// (src/offline/sincronizacao.ts) precisam usar a URL EXATA (a query faz parte da
// chave do cache do service worker). Arquivo separado de api.ts para os testes
// que mockam `lib/api` não perderem estas constantes.
export const ROTA_PREGACOES = '/pregacoes';
/** Lista enxuta para o primeiro desenho da Biblioteca (~6 KB comprimidos em vez de ~210 KB). */
export const ROTA_PREGACOES_RESUMO = '/pregacoes?resumo=1';
export const ROTA_UTILITARIOS = '/quebra-gelos?tipo=utilitario';
export const ROTA_JOGOS = '/quebra-gelos?tipo=instrucional,instrucional_utilitario';

/** Tudo que precisa estar guardado para a Biblioteca, os quebra-gelos e os utilitários funcionarem sem internet. */
export const ROTAS_CATALOGO = [ROTA_PREGACOES_RESUMO, ROTA_PREGACOES, ROTA_UTILITARIOS, ROTA_JOGOS] as const;
