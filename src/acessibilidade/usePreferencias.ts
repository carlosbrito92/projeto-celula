import { useSyncExternalStore } from 'react';
import {
  aparenciaEfetiva,
  CHAVE,
  EVENTO,
  lerPreferencias,
  lerSistema,
  type AparenciaEfetiva,
  type Preferencias,
} from './preferencias';

const CONSULTAS = ['(prefers-color-scheme: light)', '(prefers-contrast: more)'];

function assinar(aviso: () => void) {
  window.addEventListener(EVENTO, aviso);
  window.addEventListener('storage', aviso);
  const listas = typeof window.matchMedia === 'function' ? CONSULTAS.map((q) => window.matchMedia(q)) : [];
  listas.forEach((l) => l.addEventListener?.('change', aviso));
  return () => {
    window.removeEventListener(EVENTO, aviso);
    window.removeEventListener('storage', aviso);
    listas.forEach((l) => l.removeEventListener?.('change', aviso));
  };
}

// useSyncExternalStore exige snapshot estável: reaproveita o objeto enquanto o texto salvo não muda.
let ultimoTexto: string | null | undefined;
let ultimoValor: Preferencias;
function snapshotPreferencias(): Preferencias {
  let texto: string | null = null;
  try {
    texto = localStorage.getItem(CHAVE);
  } catch {
    /* sem storage */
  }
  if (texto !== ultimoTexto || ultimoValor === undefined) {
    ultimoTexto = texto;
    ultimoValor = lerPreferencias();
  }
  return ultimoValor;
}

/** Tamanho do texto e aparência escolhidos (a aparência pode ser "automatica"). */
export function usePreferencias(): Preferencias {
  return useSyncExternalStore(assinar, snapshotPreferencias, snapshotPreferencias);
}

/** Aparência já resolvida (escura, clara ou contraste), acompanhando o aparelho quando "automática". */
export function useAparencia(): AparenciaEfetiva {
  return useSyncExternalStore(
    assinar,
    () => aparenciaEfetiva(snapshotPreferencias().aparencia, lerSistema()),
    () => 'escura',
  );
}
