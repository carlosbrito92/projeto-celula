import { useSyncExternalStore } from 'react';
import { EVENTO, lerSincronizacao, type Sincronizacao } from './sincronizacao';

function assinarConexao(aviso: () => void) {
  window.addEventListener('online', aviso);
  window.addEventListener('offline', aviso);
  return () => {
    window.removeEventListener('online', aviso);
    window.removeEventListener('offline', aviso);
  };
}

/** O aparelho tem conexão agora? (`navigator.onLine` só garante "sem rede" com certeza; "com rede" pode ser falso positivo.) */
export function useOnline(): boolean {
  return useSyncExternalStore(assinarConexao, () => navigator.onLine, () => true);
}

function assinarRegistro(aviso: () => void) {
  window.addEventListener(EVENTO, aviso);
  window.addEventListener('storage', aviso);
  return () => {
    window.removeEventListener(EVENTO, aviso);
    window.removeEventListener('storage', aviso);
  };
}

// useSyncExternalStore exige snapshot estável: compara pelo texto salvo e reaproveita o objeto.
let ultimoTexto: string | null | undefined;
let ultimoValor: Sincronizacao | null = null;
function registro(): Sincronizacao | null {
  let texto: string | null = null;
  try {
    texto = localStorage.getItem('celula:offline-sincronizado');
  } catch {
    /* sem storage */
  }
  if (texto !== ultimoTexto) {
    ultimoTexto = texto;
    ultimoValor = lerSincronizacao();
  }
  return ultimoValor;
}

/** O catálogo já foi baixado e conferido neste aparelho? */
export function useSalvoOffline(): Sincronizacao | null {
  return useSyncExternalStore(assinarRegistro, registro, () => null);
}

export const TEXTO_SEM_INTERNET = 'Sem internet. O que já foi baixado continua disponível.';

/** Mensagem de "não carregou", sabendo se a causa provável é a falta de internet. Sem internet o texto é neutro de gênero/número de propósito (serve a "as pregações" e a "este quebra-gelo"). */
export function mensagemFalha(oQue: string, online: boolean): string {
  return online
    ? `Não foi possível carregar ${oQue}.`
    : 'Sem internet, e este conteúdo ainda não foi baixado neste aparelho. Conecte-se uma vez e depois será possível ler sem internet.';
}
