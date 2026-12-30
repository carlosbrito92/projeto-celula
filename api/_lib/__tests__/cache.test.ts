import { describe, expect, it } from 'vitest';
import type { VercelResponse } from '@vercel/node';
import { CACHE_CONTEUDO, setCacheConteudo } from '../cache.js';

describe('setCacheConteudo', () => {
  it('liga a CDN (s-maxage + stale-while-revalidate) e mantém o navegador revalidando', () => {
    const cab: Record<string, string> = {};
    setCacheConteudo({ setHeader: (k: string, v: string) => void (cab[k] = v) } as unknown as VercelResponse);
    expect(cab['Cache-Control']).toBe(CACHE_CONTEUDO);
    expect(CACHE_CONTEUDO).toMatch(/s-maxage=\d+/);
    expect(CACHE_CONTEUDO).toMatch(/stale-while-revalidate=\d+/);
    expect(CACHE_CONTEUDO).toMatch(/max-age=0/);
    expect(CACHE_CONTEUDO).not.toMatch(/private|no-store/);
  });
});
