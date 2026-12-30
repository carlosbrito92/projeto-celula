import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { usePregacao, usePregacoes } from '../usePregacoes';
import { ROTA_PREGACOES, ROTA_PREGACOES_RESUMO } from '../../lib/rotasApi';

const resposta = (corpo: unknown) => new Response(JSON.stringify(corpo), { status: 200 });
afterEach(() => vi.unstubAllGlobals());

describe('usePregacoes (Biblioteca)', () => {
  it('pede a lista ENXUTA: o primeiro desenho não baixa o corpo de 28 pregações', async () => {
    const pedidos: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string) => (pedidos.push(String(url)), resposta([]))));
    const { result } = renderHook(() => usePregacoes());
    await waitFor(() => expect(result.current.pregacoes).not.toBeNull());
    expect(pedidos).toHaveLength(1);
    expect(pedidos[0]).toMatch(/\/pregacoes\?resumo=1$/);
    expect(ROTA_PREGACOES_RESUMO).toBe('/pregacoes?resumo=1');
  });

  it('ordena do mais novo para o mais antigo', async () => {
    const linha = (id: string, data: string | null) => ({ id, data, created_at: '2026-01-01', tema: id, serie: null, pregador: null });
    vi.stubGlobal('fetch', vi.fn(async () => resposta([linha('velha', '2026-01-01'), linha('sem', null), linha('nova', '2026-12-01')])));
    const { result } = renderHook(() => usePregacoes());
    await waitFor(() => expect(result.current.pregacoes).not.toBeNull());
    expect(result.current.pregacoes!.map((p) => p.id)).toEqual(['nova', 'velha', 'sem']);
  });
});

describe('usePregacao (Leitura)', () => {
  it('abre pelo item; se falhar, o plano B usa a lista COMPLETA, nunca a enxuta (que não tem o corpo)', async () => {
    const pedidos: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        pedidos.push(String(url));
        if (/\/pregacoes\/p1$/.test(String(url))) throw new TypeError('Failed to fetch');
        return resposta([{ id: 'p1', tema: 'do corpo completo', conteudo: { secoes: [] } }]);
      }),
    );
    const { result } = renderHook(() => usePregacao('p1'));
    await waitFor(() => expect(result.current.carregando).toBe(false));
    expect(result.current.pregacao?.tema).toBe('do corpo completo');
    expect(pedidos[1]).toMatch(/\/pregacoes$/);
    expect(pedidos[1]).not.toMatch(/resumo/);
    expect(ROTA_PREGACOES).toBe('/pregacoes');
  });
});
