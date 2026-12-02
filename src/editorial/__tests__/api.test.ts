import { afterEach, describe, expect, it, vi } from 'vitest';
import { apagarRascunho, ErroEditorial, listarRascunhos } from '../api';

/** Fonte de token falsa: o real devolve um token novo do Clerk a cada chamada. */
const acesso = (token: string | null) => async () => token;

const resposta = (status: number, corpo?: unknown) =>
  new Response(corpo === undefined ? null : JSON.stringify(corpo), { status });

describe('cliente editorial', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('manda o token da sessão no header Authorization: Bearer', async () => {
    const f = vi.fn(async () => resposta(200, { rascunhos: [] }));
    vi.stubGlobal('fetch', f);
    await listarRascunhos(acesso('abc'));
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/api\/editorial\/rascunhos$/);
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer abc');
  });

  it.each([
    [401, /sessão expirou/],
    [403, /Espere um minuto/],
    [500, /indisponível/],
  ])('status %i vira mensagem para o líder', async (status, msg) => {
    vi.stubGlobal('fetch', vi.fn(async () => resposta(status)));
    const e = await listarRascunhos(acesso('abc')).catch((err: unknown) => err);
    expect(e).toBeInstanceOf(ErroEditorial);
    expect((e as ErroEditorial).status).toBe(status);
    expect((e as ErroEditorial).message).toMatch(msg);
  });

  it('403 com texto do servidor (e-mail fora da lista) mostra o texto; sem texto é o limite de tentativas', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => resposta(403, { erro: 'Este e-mail não tem permissão para editar.' })));
    await expect(listarRascunhos(acesso('abc'))).rejects.toMatchObject({ message: 'Este e-mail não tem permissão para editar.' });
    vi.stubGlobal('fetch', vi.fn(async () => resposta(403)));
    await expect(listarRascunhos(acesso('abc'))).rejects.toMatchObject({ message: expect.stringMatching(/Espere um minuto/) });
  });

  it('sem sessão (token null): 401 sem chamar o servidor', async () => {
    const f = vi.fn();
    vi.stubGlobal('fetch', f);
    await expect(listarRascunhos(acesso(null))).rejects.toMatchObject({ status: 401 });
    expect(f).not.toHaveBeenCalled();
  });

  it('falha de rede vira status 0', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('offline'))));
    await expect(listarRascunhos(acesso('abc'))).rejects.toMatchObject({ status: 0 });
  });

  it('DELETE com 204 resolve sem corpo', async () => {
    const f = vi.fn(async () => resposta(204));
    vi.stubGlobal('fetch', f);
    await expect(apagarRascunho(acesso('abc'), 'id-1')).resolves.toBeUndefined();
    expect((f.mock.calls[0] as unknown as [string, RequestInit])[1].method).toBe('DELETE');
  });
});
