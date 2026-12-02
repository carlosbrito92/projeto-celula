import { describe, expect, it } from 'vitest';
import { autenticarLider, perfilDeUsuario, type DepsAuth } from '../editorialAuth.js';

describe('perfilDeUsuario', () => {
  it('nome: metadado > nome da conta > parte do e-mail', () => {
    expect(perfilDeUsuario({ publicMetadata: { nome: ' Fulano de Tal ' }, fullName: 'Outro', email: 'x@y.co' }).nome).toBe('Fulano de Tal');
    expect(perfilDeUsuario({ publicMetadata: {}, fullName: 'Maria Silva', email: 'x@y.co' }).nome).toBe('Maria Silva');
    expect(perfilDeUsuario({ publicMetadata: null, fullName: '', email: 'ciclano@y.co' }).nome).toBe('ciclano');
    expect(perfilDeUsuario({}).nome).toBeNull();
  });

  it('metadado sem nome de verdade (não é texto) é ignorado; nome enorme é cortado', () => {
    expect(perfilDeUsuario({ publicMetadata: { nome: 42 }, email: 'a@b.co' }).nome).toBe('a');
    expect(perfilDeUsuario({ publicMetadata: { nome: 'x'.repeat(500) } }).nome).toHaveLength(120);
  });

  it('não existe mais permissão por metadado: `editor` no metadado não muda nada', () => {
    expect(perfilDeUsuario({ publicMetadata: { editor: false }, email: 'a@b.co' }).nome).toBe('a');
  });
});

describe('autenticarLider', () => {
  const deps = (sobre: Partial<DepsAuth> = {}): DepsAuth => ({
    verificar: async (t) => (t === 'token-bom' ? 'user_1' : null),
    perfilDe: async () => ({ nome: 'Fulano' }),
    ...sobre,
  });

  it('token válido: devolve o nome do editor (conta do Clerk, cadastro fechado)', async () => {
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

  it('conta sem nome e sem e-mail: 403, nunca grava rascunho com chave vazia', async () => {
    const r = await autenticarLider('Bearer token-bom', deps({ perfilDe: async () => ({ nome: null }) }));
    expect(r).toMatchObject({ ok: false, status: 403 });
  });

  it('falha ao consultar o Clerk: 401, sem vazar o erro', async () => {
    const r = await autenticarLider('Bearer token-bom', deps({ perfilDe: async () => { throw new Error('segredo-interno'); } }));
    expect(r).toMatchObject({ ok: false, status: 401 });
    expect(JSON.stringify(r)).not.toContain('segredo-interno');
  });
});
