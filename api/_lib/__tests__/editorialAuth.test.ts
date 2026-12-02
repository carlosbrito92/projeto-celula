import { describe, expect, it, vi } from 'vitest';
import { autenticarLider, liderPorEmail, parseLideres, type DepsAuth } from '../editorialAuth.js';

describe('parseLideres', () => {
  it('lê lista nome:email separada por ; e normaliza o e-mail', () => {
    expect(parseLideres('Fulano:Fulano@Exemplo.com; Ciclano de Tal:ciclano@exemplo.com;')).toEqual([
      { nome: 'Fulano', email: 'fulano@exemplo.com' },
      { nome: 'Ciclano de Tal', email: 'ciclano@exemplo.com' },
    ]);
  });

  it('usa o último ":" como separador (nome pode conter ":")', () => {
    expect(parseLideres('Célula: Centro:a@b.co')).toEqual([{ nome: 'Célula: Centro', email: 'a@b.co' }]);
  });

  it('tolera aspas e quebras de linha coladas no painel da Vercel', () => {
    expect(parseLideres('"Fulano:a@b.co;Ciclano:c@d.co"\n')).toEqual([
      { nome: 'Fulano', email: 'a@b.co' },
      { nome: 'Ciclano', email: 'c@d.co' },
    ]);
    expect(parseLideres("'Fulano:a@b.co'\r\n\"Ciclano:c@d.co\"")).toEqual([
      { nome: 'Fulano', email: 'a@b.co' },
      { nome: 'Ciclano', email: 'c@d.co' },
    ]);
  });

  it('ignora entrada sem nome ou com e-mail inválido, sem logar o e-mail', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(parseLideres('SemArroba:fulano.exemplo.com;:a@b.co;SoNome')).toEqual([]);
    expect(spy.mock.calls.flat().join(' ')).not.toContain('fulano.exemplo.com');
    spy.mockRestore();
  });

  it('env ausente = nenhum líder (endpoint fica fechado)', () => {
    expect(parseLideres(undefined)).toEqual([]);
  });
});

describe('liderPorEmail', () => {
  const lideres = parseLideres('Fulano:a@b.co');
  it('acha sem diferenciar maiúsculas', () => expect(liderPorEmail(' A@B.CO ', lideres)).toBe('Fulano'));
  it('e-mail desconhecido ou ausente = null', () => {
    expect(liderPorEmail('x@y.co', lideres)).toBeNull();
    expect(liderPorEmail(null, lideres)).toBeNull();
  });
});

describe('autenticarLider', () => {
  const lideres = parseLideres('Fulano:a@b.co');
  const deps = (sobre: Partial<DepsAuth> = {}): DepsAuth => ({
    lideres,
    verificar: async (t) => (t === 'token-bom' ? 'user_1' : null),
    emailDe: async () => 'a@b.co',
    ...sobre,
  });

  it('token válido e e-mail autorizado: devolve o nome do líder', async () => {
    expect(await autenticarLider('Bearer token-bom', deps())).toEqual({ ok: true, lider: 'Fulano' });
  });

  it('sem header ou formato errado: 401', async () => {
    for (const h of [undefined, '', 'token-bom', 'Basic abc', 'Bearer']) {
      expect(await autenticarLider(h, deps())).toMatchObject({ ok: false, status: 401 });
    }
  });

  it('token inválido, expirado ou que faz o verificador lançar: 401', async () => {
    expect(await autenticarLider('Bearer ruim', deps())).toMatchObject({ ok: false, status: 401 });
    const lanca = deps({ verificar: async () => { throw new Error('jwt expirado'); } });
    expect(await autenticarLider('Bearer token-bom', lanca)).toMatchObject({ ok: false, status: 401 });
  });

  it('conta válida no Clerk mas e-mail fora da lista: 403', async () => {
    const r = await autenticarLider('Bearer token-bom', deps({ emailDe: async () => 'intruso@x.co' }));
    expect(r).toMatchObject({ ok: false, status: 403 });
  });

  it('e-mail não verificado (null): 403, nunca autoriza', async () => {
    expect(await autenticarLider('Bearer token-bom', deps({ emailDe: async () => null }))).toMatchObject({ ok: false, status: 403 });
  });

  it('lista vazia = ninguém entra', async () => {
    expect(await autenticarLider('Bearer token-bom', deps({ lideres: [] }))).toMatchObject({ ok: false, status: 403 });
  });

  it('falha ao consultar o Clerk: 401, sem vazar o erro', async () => {
    const r = await autenticarLider('Bearer token-bom', deps({ emailDe: async () => { throw new Error('segredo-interno'); } }));
    expect(r).toMatchObject({ ok: false, status: 401 });
    expect(JSON.stringify(r)).not.toContain('segredo-interno');
  });
});
