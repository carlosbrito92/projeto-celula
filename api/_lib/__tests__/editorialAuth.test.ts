import { describe, expect, it } from 'vitest';
import { autenticarLider, perfilDeUsuario, type DepsAuth } from '../editorialAuth.js';

describe('perfilDeUsuario', () => {
  it('editor só com editor === true (booleano), nunca string ou truthy', () => {
    expect(perfilDeUsuario({ publicMetadata: { editor: true, nome: 'Fulano' } }).editor).toBe(true);
    for (const v of ['true', 1, 'sim', null, undefined, false]) {
      expect(perfilDeUsuario({ publicMetadata: { editor: v, nome: 'Fulano' } }).editor).toBe(false);
    }
    expect(perfilDeUsuario({ publicMetadata: {} }).editor).toBe(false);
    expect(perfilDeUsuario({ publicMetadata: null }).editor).toBe(false);
  });

  it('nome: metadado > nome da conta > parte do e-mail', () => {
    expect(perfilDeUsuario({ publicMetadata: { editor: true, nome: ' Fulano de Tal ' }, fullName: 'Outro', email: 'x@y.co' }).nome).toBe('Fulano de Tal');
    expect(perfilDeUsuario({ publicMetadata: { editor: true }, fullName: 'Maria Silva', email: 'x@y.co' }).nome).toBe('Maria Silva');
    expect(perfilDeUsuario({ publicMetadata: { editor: true }, fullName: '', email: 'ciclano@y.co' }).nome).toBe('ciclano');
    expect(perfilDeUsuario({ publicMetadata: { editor: true } }).nome).toBeNull();
  });

  it('nome que não é texto é ignorado e nome enorme é cortado', () => {
    expect(perfilDeUsuario({ publicMetadata: { editor: true, nome: 42 }, email: 'a@b.co' }).nome).toBe('a');
    expect(perfilDeUsuario({ publicMetadata: { editor: true, nome: 'x'.repeat(500) } }).nome).toHaveLength(120);
  });
});

describe('autenticarLider', () => {
  const deps = (sobre: Partial<DepsAuth> = {}): DepsAuth => ({
    verificar: async (t) => (t === 'token-bom' ? 'user_1' : null),
    perfilDe: async () => ({ editor: true, nome: 'Fulano' }),
    ...sobre,
  });

  it('token válido e conta marcada como editor: devolve o nome do líder', async () => {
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

  it('conta válida no Clerk mas sem editor: 403', async () => {
    const r = await autenticarLider('Bearer token-bom', deps({ perfilDe: async () => ({ editor: false, nome: 'Fulano' }) }));
    expect(r).toMatchObject({ ok: false, status: 403 });
  });

  it('editor sem nome nenhum: 403, nunca grava rascunho com chave vazia', async () => {
    const r = await autenticarLider('Bearer token-bom', deps({ perfilDe: async () => ({ editor: true, nome: null }) }));
    expect(r).toMatchObject({ ok: false, status: 403 });
  });

  it('falha ao consultar o Clerk: 401, sem vazar o erro', async () => {
    const r = await autenticarLider('Bearer token-bom', deps({ perfilDe: async () => { throw new Error('segredo-interno'); } }));
    expect(r).toMatchObject({ ok: false, status: 401 });
    expect(JSON.stringify(r)).not.toContain('segredo-interno');
  });
});
