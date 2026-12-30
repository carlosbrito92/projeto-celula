import { describe, expect, it, vi } from 'vitest';
import {
  aguardarControle,
  baixarCatalogo,
  confirmarSalvo,
  gravarSincronizacao,
  INTERVALO_MS,
  lerSincronizacao,
  precisaSincronizar,
  sincronizar,
  type Sincronizacao,
} from '../sincronizacao';
import { ROTA_JOGOS, ROTA_PREGACOES, ROTA_PREGACOES_RESUMO, ROTA_UTILITARIOS } from '../../lib/rotasApi';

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

describe('precisaSincronizar', () => {
  const s: Sincronizacao = { em: 1_000_000, pregacoes: 28, quebraGelos: 20 };
  it('nunca sincronizou: precisa', () => expect(precisaSincronizar(null, 5)).toBe(true));
  it('sincronizou há pouco: não precisa', () => expect(precisaSincronizar(s, s.em + INTERVALO_MS - 1)).toBe(false));
  it('passou do intervalo: precisa', () => expect(precisaSincronizar(s, s.em + INTERVALO_MS)).toBe(true));
  it('relógio voltou para trás: precisa (não confia no registro)', () => expect(precisaSincronizar(s, s.em - 1)).toBe(true));
});

describe('armazenamento do registro', () => {
  it('grava e lê de volta', () => {
    const st = storageMemoria();
    const s = { em: 42, pregacoes: 3, quebraGelos: 4 };
    gravarSincronizacao(s, st);
    expect(lerSincronizacao(st)).toEqual(s);
  });
  it('lixo ou formato errado vira null, nunca quebra', () => {
    const st = storageMemoria();
    st.setItem('celula:offline-sincronizado', '{nao e json');
    expect(lerSincronizacao(st)).toBeNull();
    st.setItem('celula:offline-sincronizado', JSON.stringify({ em: 'ontem' }));
    expect(lerSincronizacao(st)).toBeNull();
  });
  it('storage que lança erro (modo privado) não quebra', () => {
    const quebrado = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); } } as unknown as Storage;
    expect(lerSincronizacao(quebrado)).toBeNull();
    expect(() => gravarSincronizacao({ em: 1, pregacoes: 1, quebraGelos: 1 }, quebrado)).not.toThrow();
  });
});

describe('baixarCatalogo', () => {
  it('busca as 4 rotas do catálogo (inclui a lista enxuta) e conta o que veio', async () => {
    const buscar = vi.fn(async (rota: string) => {
      if (rota === ROTA_PREGACOES_RESUMO) return [{}, {}, {}];
      if (rota === ROTA_PREGACOES) return [{}, {}, {}];
      if (rota === ROTA_UTILITARIOS) return [{}];
      if (rota === ROTA_JOGOS) return [{}, {}];
      throw new Error('rota inesperada ' + rota);
    });
    expect(await baixarCatalogo(buscar as never)).toEqual({ pregacoes: 3, quebraGelos: 3 });
    expect(buscar).toHaveBeenCalledTimes(4);
  });
  it('se uma rota falha, o download inteiro falha (não registra meia sincronização)', async () => {
    const buscar = vi.fn(async (rota: string) => {
      if (rota === ROTA_JOGOS) throw new Error('sem rede');
      return [];
    });
    await expect(baixarCatalogo(buscar as never)).rejects.toThrow('sem rede');
  });
});

describe('confirmarSalvo', () => {
  const cacheCom = (urls: string[]) =>
    ({ open: async () => ({ match: async (u: string) => (urls.includes(u) ? ({} as Response) : undefined) }) }) as unknown as CacheStorage;
  const base = 'https://x.test/api';
  const todas = [ROTA_PREGACOES_RESUMO, ROTA_PREGACOES, ROTA_UTILITARIOS, ROTA_JOGOS].map((r) => base + r);

  it('true quando as 4 rotas estão no cache', async () => {
    expect(await confirmarSalvo(cacheCom(todas), base, 1, 0)).toBe(true);
  });
  it('false se falta uma', async () => {
    expect(await confirmarSalvo(cacheCom(todas.slice(1)), base, 2, 0)).toBe(false);
  });
  it('tenta de novo: o service worker grava logo depois da resposta', async () => {
    let rodada = 0;
    const cs = {
      open: async () => {
        rodada++;
        return { match: async (u: string) => (rodada >= 3 && todas.includes(u) ? ({} as Response) : undefined) };
      },
    } as unknown as CacheStorage;
    expect(await confirmarSalvo(cs, base, 4, 0)).toBe(true);
  });
  it('sem Cache API: false', async () => {
    expect(await confirmarSalvo(undefined, base, 1, 0)).toBe(false);
  });
});

describe('aguardarControle', () => {
  it('já controlado: true na hora', async () => {
    const sw = { ready: Promise.resolve({}), controller: {}, addEventListener: vi.fn() };
    expect(await aguardarControle(sw as never, 50)).toBe(true);
  });
  it('assume depois (primeira visita): espera o controllerchange', async () => {
    let ouvinte: () => void = () => {};
    const sw = {
      ready: Promise.resolve({}),
      controller: null as unknown,
      addEventListener: (_: string, f: () => void) => { ouvinte = f; },
    };
    const p = aguardarControle(sw as never, 1000);
    await Promise.resolve();
    await Promise.resolve();
    sw.controller = {};
    ouvinte();
    expect(await p).toBe(true);
  });
  it('nunca assume (ex.: modo dev, sem SW): false pelo tempo limite', async () => {
    const sw = { ready: new Promise(() => {}), controller: null, addEventListener: vi.fn() };
    expect(await aguardarControle(sw as never, 20)).toBe(false);
  });
});

describe('sincronizar', () => {
  const base = { buscar: vi.fn(), cacheStorage: undefined as CacheStorage | undefined, apiBase: 'https://x.test/api' };
  it('sem service worker controlando não registra nada (não adianta: nada seria guardado)', async () => {
    const st = storageMemoria();
    const r = await sincronizar({ ...base, controla: async () => false, storage: st, agora: () => 1, persistir: vi.fn() });
    expect(r).toBeNull();
    expect(lerSincronizacao(st)).toBeNull();
  });
  it('baixou mas o cache não confirma: não registra (não promete o que não tem)', async () => {
    const st = storageMemoria();
    const buscar = vi.fn(async () => []);
    const r = await sincronizar({ ...base, buscar: buscar as never, controla: async () => true, storage: st, agora: () => 1, persistir: vi.fn(), tentativas: 1, espera: 0 });
    expect(r).toBeNull();
    expect(lerSincronizacao(st)).toBeNull();
  });
  it('baixou, confirmou: registra e pede armazenamento persistente', async () => {
    const st = storageMemoria();
    const urls = [ROTA_PREGACOES_RESUMO, ROTA_PREGACOES, ROTA_UTILITARIOS, ROTA_JOGOS].map((r) => 'https://x.test/api' + r);
    const cacheStorage = { open: async () => ({ match: async (u: string) => (urls.includes(u) ? ({} as Response) : undefined) }) } as unknown as CacheStorage;
    const buscar = vi.fn(async (rota: string) => (rota === ROTA_PREGACOES || rota === ROTA_PREGACOES_RESUMO ? [{}, {}] : [{}]));
    const persistir = vi.fn();
    const r = await sincronizar({ buscar: buscar as never, cacheStorage, apiBase: 'https://x.test/api', controla: async () => true, storage: st, agora: () => 99, persistir, tentativas: 1, espera: 0 });
    expect(r).toEqual({ em: 99, pregacoes: 2, quebraGelos: 2 });
    expect(lerSincronizacao(st)).toEqual(r);
    expect(persistir).toHaveBeenCalledTimes(1);
  });
});
