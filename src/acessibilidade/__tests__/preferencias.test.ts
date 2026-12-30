import { describe, expect, it, vi } from 'vitest';
import {
  aparenciaEfetiva,
  aplicarPreferencias,
  ESCALAS_TEXTO,
  lerPreferencias,
  PREFERENCIAS_PADRAO,
  salvarPreferencias,
} from '../preferencias';

function storageMemoria(): Storage {
  const d = new Map<string, string>();
  return {
    getItem: (k) => d.get(k) ?? null,
    setItem: (k, v) => void d.set(k, v),
    removeItem: (k) => void d.delete(k),
    clear: () => d.clear(),
    key: () => null,
    length: 0,
  } as Storage;
}

describe('preferências de exibição', () => {
  it('sem nada salvo, vale o padrão atual do app (texto normal, escuro)', () => {
    expect(lerPreferencias(storageMemoria())).toEqual(PREFERENCIAS_PADRAO);
    expect(PREFERENCIAS_PADRAO).toEqual({ tamanhoTexto: 'normal', aparencia: 'escura' });
  });

  it('grava e lê de volta', () => {
    const st = storageMemoria();
    salvarPreferencias({ tamanhoTexto: 'maior', aparencia: 'contraste' }, st);
    expect(lerPreferencias(st)).toEqual({ tamanhoTexto: 'maior', aparencia: 'contraste' });
  });

  it('valor inválido ou JSON quebrado cai no padrão, campo a campo', () => {
    const st = storageMemoria();
    st.setItem('celula:preferencias', '{ruim');
    expect(lerPreferencias(st)).toEqual(PREFERENCIAS_PADRAO);
    st.setItem('celula:preferencias', JSON.stringify({ tamanhoTexto: 'gigante', aparencia: 'clara' }));
    expect(lerPreferencias(st)).toEqual({ tamanhoTexto: 'normal', aparencia: 'clara' });
  });

  it('storage que lança erro (modo privado) não quebra', () => {
    const quebrado = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); } } as unknown as Storage;
    expect(lerPreferencias(quebrado)).toEqual(PREFERENCIAS_PADRAO);
    expect(() => salvarPreferencias(PREFERENCIAS_PADRAO, quebrado)).not.toThrow();
  });

  it('as escalas crescem de forma monótona, começando em 1 (nunca reduz o texto)', () => {
    const valores = [ESCALAS_TEXTO.normal, ESCALAS_TEXTO.grande, ESCALAS_TEXTO.maior, ESCALAS_TEXTO.maximo];
    expect(valores[0]).toBe(1);
    expect([...valores].sort((a, b) => a - b)).toEqual(valores);
    expect(valores[3]).toBeGreaterThanOrEqual(1.5);
  });
});

describe('aparenciaEfetiva', () => {
  const sistema = (claro: boolean, contrasteAlto: boolean) => ({ claro, contrasteAlto });
  it('escolha explícita vence o aparelho', () => {
    expect(aparenciaEfetiva('escura', sistema(true, true))).toBe('escura');
    expect(aparenciaEfetiva('clara', sistema(false, false))).toBe('clara');
    expect(aparenciaEfetiva('contraste', sistema(true, false))).toBe('contraste');
  });
  it('automática segue o aparelho; contraste alto pesa mais que claro/escuro', () => {
    expect(aparenciaEfetiva('automatica', sistema(false, false))).toBe('escura');
    expect(aparenciaEfetiva('automatica', sistema(true, false))).toBe('clara');
    expect(aparenciaEfetiva('automatica', sistema(true, true))).toBe('contraste');
    expect(aparenciaEfetiva('automatica', sistema(false, true))).toBe('contraste');
  });
});

describe('aplicarPreferencias', () => {
  it('escreve a escala e a aparência no elemento raiz', () => {
    const raiz = document.createElement('html');
    aplicarPreferencias({ tamanhoTexto: 'grande', aparencia: 'clara' }, { claro: false, contrasteAlto: false }, raiz);
    expect(raiz.style.getPropertyValue('--escala-texto')).toBe(String(ESCALAS_TEXTO.grande));
    expect(raiz.dataset.aparencia).toBe('clara');
  });
  it('automática grava a aparência já resolvida, não a palavra "automatica"', () => {
    const raiz = document.createElement('html');
    aplicarPreferencias({ tamanhoTexto: 'normal', aparencia: 'automatica' }, { claro: true, contrasteAlto: false }, raiz);
    expect(raiz.dataset.aparencia).toBe('clara');
  });
  it('dispara o evento para quem observa', () => {
    const ouvinte = vi.fn();
    window.addEventListener('celula:preferencias-atualizadas', ouvinte);
    salvarPreferencias({ tamanhoTexto: 'maximo', aparencia: 'escura' }, storageMemoria());
    window.removeEventListener('celula:preferencias-atualizadas', ouvinte);
    expect(ouvinte).toHaveBeenCalledTimes(1);
  });
});
