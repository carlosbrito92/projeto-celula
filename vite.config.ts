import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { ehRotaDeConteudo } from './src/pwa/rotasCache.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Registro manual via registerSW() em src/main.tsx — sem isso, o script
      // de registro auto-injetado (default do plugin) deixa o SW "instalado
      // mas esperando" em vez de ativar de fato via skipWaiting, e o tema
      // novo só aparece depois que o usuário limpa dados do site manualmente
      // (CLAUDE.md, hurdle 2026-07-30/08-01/08-16 — e conflita direto com
      // localStorage de anotações pessoais, que não pode ser limpo junto).
      injectRegister: false,
      includeAssets: ['favicon.svg'],
      workbox: {
        // Remove caches de versões anteriores do SW na ativação — sem isso,
        // cache morto se acumula a cada deploy (não afeta o bug de tema não
        // atualizar em si, que é o registerSW() ausente em main.tsx, mas é
        // limpeza que deveria estar ligada desde sempre).
        cleanupOutdatedCaches: true,
        // A versão nova assume sozinha. Sem isso, o sw.js gerado só chama
        // skipWaiting() quando recebe a mensagem SKIP_WAITING (modo "prompt"),
        // que nada no app envia: a versão nova baixava e ficava "esperando"
        // para sempre, e só limpar o cache resolvia (confirmado em teste com
        // duas builds, 2026-11-12). A recarga em momento seguro fica em
        // src/pwa/atualizacao.ts.
        skipWaiting: true,
        clientsClaim: true,
        // playroomkit (chunk Lobby-*.js, protótipo V2 em /v2/quem-sou-eu) é
        // ~800kB, e puxa o SDK do Discord (peer dep opcional que não usamos,
        // vira o chunk output-*.js) — nenhum dos dois faz sentido pré-cachear
        // pra todo usuário da V1 que nunca visita essa rota. Fora do
        // precache; se alguém abrir /v2 mesmo assim, carrega sob demanda e o
        // navegador cacheia normal. Nomes de chunk são auto-gerados — se o
        // precache crescer de novo inesperadamente depois de mexer em
        // dependências, procurar chunk novo só alcançável a partir de
        // Lobby.js e adicionar aqui.
        globIgnores: ['**/Lobby-*', '**/output-*.js'],
        // Offline do conteúdo (2026-12-30, Fase 1): pregações e quebra-gelos já
        // abertos continuam disponíveis sem internet. Stale-while-revalidate:
        // responde na hora com a cópia guardada e atualiza em segundo plano, então
        // o app abre rápido e a versão nova aparece na abertura seguinte. Só GET
        // de leitura (ver src/pwa/rotasCache.ts). Offline de TODO o catálogo desde
        // a primeira abertura é a Fase 2.
        runtimeCaching: [
          {
            urlPattern: ehRotaDeConteudo,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'api-conteudo',
              cacheableResponse: { statuses: [200] },
              expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 60 },
            },
          },
        ],
      },
      manifest: {
        name: 'Projeto Célula',
        short_name: 'Célula',
        description: 'Biblioteca de pregações, quebra-gelos e utilitários para células.',
        theme_color: '#0a0805',
        background_color: '#0a0805',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
  },
})
