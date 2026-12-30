// Offline do catálogo desde a primeira abertura (Fase 2).
//
// O service worker (vite.config.ts, runtimeCaching) já guarda toda leitura de
// /api/pregacoes e /api/quebra-gelos que o app faz. O que faltava: a primeira
// visita não passa pelo service worker (ele ainda está instalando) e quem nunca
// abriu uma tela não tinha nada guardado. Aqui, depois que o service worker
// assume, o app busca as 3 listas do catálogo (as mesmas URLs que as telas usam)
// e confirma no Cache API que elas ficaram guardadas. Só então registra "salvo
// neste aparelho" — nunca promete offline sem ter conferido.
//
// Sem IndexedDB de propósito: um segundo armazenamento duplicaria o do service
// worker e criaria duas fontes de verdade. A lista já traz o conteúdo completo, e
// `apiGetItem` acha cada item nela.
//
// Registro (`celula:offline-sincronizado`): só quando e quantos itens. Sem PII,
// mesmo princípio de nomesStorage/dicasStorage.
import { API_BASE_URL, apiGet } from '../lib/api';
import { ROTAS_CATALOGO, ROTA_JOGOS, ROTA_PREGACOES, ROTA_PREGACOES_RESUMO, ROTA_UTILITARIOS } from '../lib/rotasApi';

export const CHAVE = 'celula:offline-sincronizado';
export const EVENTO = 'celula:offline-atualizado';
/** Nome do cache do runtimeCaching em vite.config.ts. */
export const NOME_CACHE = 'api-conteudo';
/** Refaz o download se o último passou disso. A leitura normal já atualiza o cache por stale-while-revalidate. */
export const INTERVALO_MS = 6 * 60 * 60 * 1000;

export interface Sincronizacao {
  em: number;
  pregacoes: number;
  quebraGelos: number;
}

export function lerSincronizacao(storage: Storage = localStorage): Sincronizacao | null {
  try {
    const bruto = storage.getItem(CHAVE);
    if (!bruto) return null;
    const v = JSON.parse(bruto) as Partial<Sincronizacao>;
    if (typeof v.em !== 'number' || typeof v.pregacoes !== 'number' || typeof v.quebraGelos !== 'number') return null;
    return { em: v.em, pregacoes: v.pregacoes, quebraGelos: v.quebraGelos };
  } catch {
    return null;
  }
}

export function gravarSincronizacao(s: Sincronizacao, storage: Storage = localStorage): void {
  try {
    storage.setItem(CHAVE, JSON.stringify(s));
  } catch {
    // modo privado/cota: segue sem o registro (só some o aviso "salvo neste aparelho")
  }
  try {
    window.dispatchEvent(new Event(EVENTO));
  } catch {
    // sem window (teste de node)
  }
}

export function precisaSincronizar(ultima: Sincronizacao | null, agora: number): boolean {
  if (!ultima) return true;
  if (agora < ultima.em) return true; // relógio voltou: não confia no registro
  return agora - ultima.em >= INTERVALO_MS;
}

type Buscar = <T>(rota: string) => Promise<T>;

/**
 * Busca as listas do catálogo: a enxuta (primeiro desenho da Biblioteca), a completa
 * (leitura offline de qualquer pregação) e as duas de quebra-gelos/utilitários.
 * Falha inteira se qualquer uma falhar: não existe "meio salvo".
 */
export async function baixarCatalogo(buscar: Buscar = apiGet): Promise<{ pregacoes: number; quebraGelos: number }> {
  const [, pregacoes, utilitarios, jogos] = await Promise.all([
    buscar<unknown[]>(ROTA_PREGACOES_RESUMO),
    buscar<unknown[]>(ROTA_PREGACOES),
    buscar<unknown[]>(ROTA_UTILITARIOS),
    buscar<unknown[]>(ROTA_JOGOS),
  ]);
  return { pregacoes: pregacoes.length, quebraGelos: utilitarios.length + jogos.length };
}

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * As 3 listas estão mesmo no cache do service worker? O service worker grava logo
 * depois de entregar a resposta, então tenta algumas vezes antes de desistir.
 */
export async function confirmarSalvo(
  cacheStorage: CacheStorage | undefined,
  apiBase: string = API_BASE_URL,
  tentativas = 5,
  espera = 300,
): Promise<boolean> {
  if (!cacheStorage) return false;
  for (let i = 0; i < tentativas; i++) {
    try {
      const cache = await cacheStorage.open(NOME_CACHE);
      const achados = await Promise.all(ROTAS_CATALOGO.map((rota) => cache.match(apiBase + rota)));
      if (achados.every(Boolean)) return true;
    } catch {
      return false;
    }
    if (i < tentativas - 1) await esperar(espera);
  }
  return false;
}

type SW = Pick<ServiceWorkerContainer, 'ready' | 'controller' | 'addEventListener'>;

/** O service worker já controla esta página? Na primeira visita ele assume um instante depois de instalar. */
export async function aguardarControle(sw: SW | undefined, limiteMs = 15000): Promise<boolean> {
  if (!sw) return false;
  const expirou = new Promise<'tempo'>((r) => setTimeout(() => r('tempo'), limiteMs));
  if ((await Promise.race([sw.ready, expirou])) === 'tempo') return false;
  if (sw.controller) return true;
  return new Promise<boolean>((resolve) => {
    const t = setTimeout(() => resolve(!!sw.controller), limiteMs);
    sw.addEventListener(
      'controllerchange',
      () => {
        clearTimeout(t);
        resolve(true);
      },
      { once: true },
    );
  });
}

export interface DependenciasSync {
  buscar: Buscar;
  cacheStorage: CacheStorage | undefined;
  apiBase: string;
  controla: () => Promise<boolean>;
  storage: Storage;
  agora: () => number;
  persistir: () => void;
  tentativas?: number;
  espera?: number;
}

/** Baixa, confere e registra. Devolve o registro, ou null se não deu para garantir o offline. */
export async function sincronizar(d: DependenciasSync): Promise<Sincronizacao | null> {
  if (!(await d.controla())) return null;
  const contagem = await baixarCatalogo(d.buscar);
  if (!(await confirmarSalvo(d.cacheStorage, d.apiBase, d.tentativas, d.espera))) return null;
  const registro = { em: d.agora(), ...contagem };
  gravarSincronizacao(registro, d.storage);
  d.persistir();
  return registro;
}

let emAndamento = false;

/**
 * Liga o download automático: alguns segundos depois de abrir o app, quando o app
 * volta a ficar visível e quando a internet volta — sempre só se passou o
 * intervalo (ou se nunca baixou). Falha em silêncio: o app funciona igual, só
 * sem a garantia offline.
 */
export function iniciarSincronizacao(): void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;

  const tentar = () => {
    if (emAndamento || !navigator.onLine) return;
    if (!precisaSincronizar(lerSincronizacao(), Date.now())) return;
    emAndamento = true;
    sincronizar({
      buscar: apiGet,
      cacheStorage: typeof caches === 'undefined' ? undefined : caches,
      apiBase: API_BASE_URL,
      controla: () => aguardarControle(navigator.serviceWorker),
      storage: localStorage,
      agora: () => Date.now(),
      persistir: () => {
        // Pede ao navegador para não apagar o que foi guardado quando o aparelho
        // ficar sem espaço. Pode ser negado; não muda nada para o usuário.
        void navigator.storage?.persist?.().catch(() => {});
      },
    })
      .catch(() => {})
      .finally(() => {
        emAndamento = false;
      });
  };

  // Espera a abertura terminar: o download não pode competir com o primeiro desenho da tela.
  const agendar = () => window.setTimeout(tentar, 3000);
  if (document.readyState === 'complete') agendar();
  else window.addEventListener('load', agendar, { once: true });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') tentar();
  });
  window.addEventListener('online', tentar);
}
