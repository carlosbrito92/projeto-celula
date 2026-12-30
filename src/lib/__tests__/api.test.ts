import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiGetItem } from '../api';

const resposta = (corpo: unknown, status = 200) => ({ ok: status < 400, status, json: async () => corpo }) as Response;

afterEach(() => vi.unstubAllGlobals());

describe('apiGetItem', () => {
  it('devolve o item quando a rota do item responde', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(resposta({ id: 'a', nome: 'do item' }));
    vi.stubGlobal('fetch', fetchMock);
    expect(await apiGetItem('/x/a', '/x', 'a')).toEqual({ id: 'a', nome: 'do item' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('sem rede, acha o item na lista que já está guardada', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(resposta([{ id: 'b' }, { id: 'a', nome: 'da lista' }]));
    vi.stubGlobal('fetch', fetchMock);
    expect(await apiGetItem('/x/a', '/x', 'a')).toEqual({ id: 'a', nome: 'da lista' });
  });

  it('com erro do servidor também recorre à lista', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(resposta({}, 500)).mockResolvedValueOnce(resposta([{ id: 'a' }]));
    vi.stubGlobal('fetch', fetchMock);
    expect(await apiGetItem('/x/a', '/x', 'a')).toEqual({ id: 'a' });
  });

  it('item que não existe nem na lista mantém o erro original', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(resposta({}, 404)).mockResolvedValueOnce(resposta([{ id: 'z' }]));
    vi.stubGlobal('fetch', fetchMock);
    await expect(apiGetItem('/x/a', '/x', 'a')).rejects.toThrow('404');
  });

  it('lista indisponível também mantém o erro original, não o da lista', async () => {
    const fetchMock = vi.fn().mockRejectedValueOnce(new TypeError('Failed to fetch')).mockRejectedValueOnce(new TypeError('lista'));
    vi.stubGlobal('fetch', fetchMock);
    await expect(apiGetItem('/x/a', '/x', 'a')).rejects.toThrow('Failed to fetch');
  });
});
