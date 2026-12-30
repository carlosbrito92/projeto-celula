import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { mensagemFalha, useOnline, useSalvoOffline } from '../useOffline';
import { gravarSincronizacao } from '../sincronizacao';

function Sonda() {
  const online = useOnline();
  const salvo = useSalvoOffline();
  return <p>{`online=${online};salvo=${salvo ? salvo.pregacoes : 'nao'}`}</p>;
}

afterEach(() => {
  localStorage.clear();
  Object.defineProperty(navigator, 'onLine', { value: true, configurable: true });
});

describe('useOnline', () => {
  it('acompanha os eventos online/offline', () => {
    render(<Sonda />);
    expect(screen.getByText(/online=true/)).toBeInTheDocument();
    act(() => {
      Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
      window.dispatchEvent(new Event('offline'));
    });
    expect(screen.getByText(/online=false/)).toBeInTheDocument();
  });
});

describe('useSalvoOffline', () => {
  it('começa vazio e atualiza quando o download termina', () => {
    render(<Sonda />);
    expect(screen.getByText(/salvo=nao/)).toBeInTheDocument();
    act(() => gravarSincronizacao({ em: 1, pregacoes: 28, quebraGelos: 20 }));
    expect(screen.getByText(/salvo=28/)).toBeInTheDocument();
  });
});

describe('mensagemFalha', () => {
  it('com internet: mensagem simples', () => {
    expect(mensagemFalha('as pregações', true)).toBe('Não foi possível carregar as pregações.');
  });
  it('sem internet: explica e diz o que fazer', () => {
    const m = mensagemFalha('as pregações', false);
    expect(m).toMatch(/Sem internet/);
    expect(mensagemFalha('este quebra-gelo', false)).toBe(m);
    expect(m).toMatch(/Conecte-se uma vez/);
  });
});
