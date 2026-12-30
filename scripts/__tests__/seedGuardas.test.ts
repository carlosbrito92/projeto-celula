import { describe, expect, it } from 'vitest';
import { escolherCredencial, orfasNoBanco, problemaDeCopiaLocal } from '../seedGuardas';

describe('orfasNoBanco', () => {
  it('lista o que está no banco e não existe localmente', () => {
    expect(orfasNoBanco(['a.json', 'b.json', 'c.json'], ['a.json', 'c.json'])).toEqual(['b.json']);
  });
  it('linha sem arquivo_origem também é sinalizada', () => {
    expect(orfasNoBanco([null, 'a.json'], ['a.json'])).toEqual(['(sem arquivo_origem)']);
  });
  it('nada a apontar quando tudo existe', () => {
    expect(orfasNoBanco(['a.json'], ['a.json', 'novo.json'])).toEqual([]);
  });
});

describe('problemaDeCopiaLocal', () => {
  it('main em dia = sem problema', () => {
    expect(problemaDeCopiaLocal('main', 0)).toBeNull();
  });
  it('fora da main é problema', () => {
    expect(problemaDeCopiaLocal('minha-branch', 0)).toMatch(/minha-branch/);
  });
  it('main atrás da origin é problema e manda dar pull', () => {
    expect(problemaDeCopiaLocal('main', 3)).toMatch(/git pull origin main/);
  });
});

describe('escolherCredencial', () => {
  const todas = { DATABASE_URL_SEED: 'pg://seed', DATABASE_URL_SEED_QG: 'pg://qg', DATABASE_URL_ADMIN: 'pg://admin' };

  it('sem credencial de CI usa o owner, em qualquer modo', () => {
    expect(escolherCredencial(null, { DATABASE_URL_ADMIN: 'pg://admin' })).toEqual({ url: 'pg://admin', ci: false });
    expect(escolherCredencial('quebra-gelos', { DATABASE_URL_ADMIN: 'pg://admin' })).toEqual({ url: 'pg://admin', ci: false });
  });
  it('sem nenhuma credencial é erro', () => {
    expect(escolherCredencial('pregacoes', {})).toHaveProperty('erro');
  });
  it('pregações usam só DATABASE_URL_SEED', () => {
    expect(escolherCredencial('pregacoes', todas)).toEqual({ url: 'pg://seed', ci: true });
    expect(escolherCredencial('pregacoes', { DATABASE_URL_SEED_QG: 'pg://qg' })).toHaveProperty('erro');
  });
  it('quebra-gelos e utilitários usam só DATABASE_URL_SEED_QG', () => {
    expect(escolherCredencial('quebra-gelos', todas)).toEqual({ url: 'pg://qg', ci: true });
    expect(escolherCredencial('utilitarios', todas)).toEqual({ url: 'pg://qg', ci: true });
    expect(escolherCredencial('quebra-gelos', { DATABASE_URL_SEED: 'pg://seed' })).toHaveProperty('erro');
  });
  it('credencial de CI nunca cai no owner nem aceita outro diretório', () => {
    expect(escolherCredencial('quebra-gelos', { DATABASE_URL_SEED: 'pg://seed', DATABASE_URL_ADMIN: 'pg://admin' })).toHaveProperty('erro');
    expect(escolherCredencial('rascunhos', todas)).toHaveProperty('erro');
  });
  it('credencial de CI recusa o modo completo (truncate)', () => {
    expect(escolherCredencial(null, todas)).toHaveProperty('erro');
    expect(escolherCredencial(null, { DATABASE_URL_SEED_QG: 'pg://qg' })).toHaveProperty('erro');
  });
  it('secret vazio conta como ausente', () => {
    expect(escolherCredencial('quebra-gelos', { DATABASE_URL_SEED_QG: '', DATABASE_URL_ADMIN: 'pg://admin' })).toEqual({ url: 'pg://admin', ci: false });
  });
});
