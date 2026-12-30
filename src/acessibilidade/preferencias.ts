// Preferências de exibição (Fase 3, público 50+): tamanho do texto e aparência.
//
// Guardadas só no aparelho (`localStorage`), sem PII, mesmo princípio de
// nomesStorage/dicasStorage. Valem para o app todo, não só para a Leitura:
//  - tamanho do texto → `--escala-texto` na raiz; todo `font-size` do CSS a
//    multiplica (ver src/test/acessibilidadeCss.test.ts, que impede px solto).
//  - aparência → `data-aparencia` na raiz + tema do app/Leitura (ver
//    src/acessibilidade/useAparencia.ts e src/themes/registry.ts).
//
// O padrão preserva o visual de sempre (texto normal, escuro): quem não mexe não
// percebe diferença. "Automática" é opcional e segue o aparelho.

import { PADRAO_MINC, PADRAO_MINC_CLARO, PADRAO_MINC_CONTRASTE } from '../themes/registry';

export type TamanhoTexto = 'normal' | 'grande' | 'maior' | 'maximo';
export type Aparencia = 'escura' | 'clara' | 'contraste' | 'automatica';
/** Aparência já resolvida: nunca "automatica". */
export type AparenciaEfetiva = Exclude<Aparencia, 'automatica'>;

export interface Preferencias {
  tamanhoTexto: TamanhoTexto;
  aparencia: Aparencia;
}

export const CHAVE = 'celula:preferencias';
export const EVENTO = 'celula:preferencias-atualizadas';

export const ESCALAS_TEXTO: Record<TamanhoTexto, number> = {
  normal: 1,
  grande: 1.15,
  maior: 1.3,
  maximo: 1.5,
};

export const PREFERENCIAS_PADRAO: Preferencias = { tamanhoTexto: 'normal', aparencia: 'escura' };

const TAMANHOS = Object.keys(ESCALAS_TEXTO) as TamanhoTexto[];
const APARENCIAS: Aparencia[] = ['escura', 'clara', 'contraste', 'automatica'];

export function lerPreferencias(storage: Storage = localStorage): Preferencias {
  try {
    const v = JSON.parse(storage.getItem(CHAVE) ?? 'null') as Partial<Preferencias> | null;
    return {
      tamanhoTexto: TAMANHOS.includes(v?.tamanhoTexto as TamanhoTexto) ? (v!.tamanhoTexto as TamanhoTexto) : PREFERENCIAS_PADRAO.tamanhoTexto,
      aparencia: APARENCIAS.includes(v?.aparencia as Aparencia) ? (v!.aparencia as Aparencia) : PREFERENCIAS_PADRAO.aparencia,
    };
  } catch {
    return PREFERENCIAS_PADRAO;
  }
}

export function salvarPreferencias(p: Preferencias, storage: Storage = localStorage): void {
  try {
    storage.setItem(CHAVE, JSON.stringify(p));
  } catch {
    // modo privado/cota: a escolha vale só até recarregar
  }
  try {
    window.dispatchEvent(new Event(EVENTO));
  } catch {
    // sem window
  }
}

export interface Sistema {
  claro: boolean;
  contrasteAlto: boolean;
}

/** O que o aparelho pede agora (modo claro e contraste alto), via `matchMedia`. */
export function lerSistema(win: Pick<Window, 'matchMedia'> = window): Sistema {
  const consulta = (q: string) => (typeof win.matchMedia === 'function' ? win.matchMedia(q).matches : false);
  return { claro: consulta('(prefers-color-scheme: light)'), contrasteAlto: consulta('(prefers-contrast: more)') };
}

export function aparenciaEfetiva(a: Aparencia, sistema: Sistema): AparenciaEfetiva {
  if (a !== 'automatica') return a;
  if (sistema.contrasteAlto) return 'contraste';
  return sistema.claro ? 'clara' : 'escura';
}

/** Escreve as preferências na raiz do documento (escala do texto, aparência e `color-scheme`). */
export function aplicarPreferencias(p: Preferencias, sistema: Sistema = lerSistema(), raiz: HTMLElement = document.documentElement): void {
  const efetiva = aparenciaEfetiva(p.aparencia, sistema);
  raiz.style.setProperty('--escala-texto', String(ESCALAS_TEXTO[p.tamanhoTexto]));
  raiz.dataset.aparencia = efetiva;
  raiz.style.colorScheme = efetiva === 'clara' ? 'light' : 'dark';
  // Barra do navegador/aparelho acompanha o fundo.
  const fundo = { escura: PADRAO_MINC, clara: PADRAO_MINC_CLARO, contraste: PADRAO_MINC_CONTRASTE }[efetiva].cores.bg;
  raiz.ownerDocument.querySelector('meta[name="theme-color"]')?.setAttribute('content', fundo);
}

/** Aplica ao abrir o app e reaplica quando a preferência ou o aparelho mudam. Chamar antes do primeiro desenho. */
export function iniciarPreferencias(): void {
  if (typeof window === 'undefined') return;
  const reaplicar = () => aplicarPreferencias(lerPreferencias());
  reaplicar();
  window.addEventListener(EVENTO, reaplicar);
  window.addEventListener('storage', reaplicar);
  for (const q of ['(prefers-color-scheme: light)', '(prefers-contrast: more)']) {
    if (typeof window.matchMedia === 'function') window.matchMedia(q).addEventListener?.('change', reaplicar);
  }
}
