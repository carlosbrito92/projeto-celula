import { useSyncExternalStore } from 'react';

/**
 * `matchMedia` reativo. Sem `matchMedia` (jsdom, SSR) devolve `false`: o layout
 * de tela estreita é o padrão, e o de tela larga é um acréscimo.
 */
export function useMediaQuery(consulta: string): boolean {
  return useSyncExternalStore(
    (aoMudar) => {
      if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {};
      const m = window.matchMedia(consulta);
      m.addEventListener('change', aoMudar);
      return () => m.removeEventListener('change', aoMudar);
    },
    () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(consulta).matches,
    () => false,
  );
}
