import { describe, expect, it } from 'vitest';
import { ehRotaDeConteudo } from '../rotasCache';

const ID = '3f2b8c1e-9d4a-4b6e-8f10-1a2b3c4d5e6f';
const req = (url: string, method = 'GET') => ({ url: new URL(url), request: new Request(url, { method }) });

describe('ehRotaDeConteudo', () => {
  it('guarda a leitura de pregações e quebra-gelos (lista e item), em qualquer origem', () => {
    expect(ehRotaDeConteudo(req('https://projeto-celula.vercel.app/api/pregacoes'))).toBe(true);
    expect(ehRotaDeConteudo(req(`https://projeto-celula.vercel.app/api/pregacoes/${ID}`))).toBe(true);
    expect(ehRotaDeConteudo(req('https://projeto-celula.vercel.app/api/quebra-gelos?tipo=utilitario'))).toBe(true);
    expect(ehRotaDeConteudo(req(`https://projeto-celula.vercel.app/api/quebra-gelos/${ID}`))).toBe(true);
    expect(ehRotaDeConteudo(req('https://localhost/api/pregacoes'))).toBe(true);
    // lista enxuta da Biblioteca: a query não muda o caminho, então entra (chave do cache própria)
    expect(ehRotaDeConteudo(req('https://projeto-celula.vercel.app/api/pregacoes?resumo=1'))).toBe(true);
  });
  it('nunca guarda a área editorial (rascunhos, publicação, tokens)', () => {
    expect(ehRotaDeConteudo(req('https://projeto-celula.vercel.app/api/editorial/rascunhos'))).toBe(false);
    expect(ehRotaDeConteudo(req('https://projeto-celula.vercel.app/api/editorial/publicar', 'POST'))).toBe(false);
    expect(ehRotaDeConteudo(req(`https://projeto-celula.vercel.app/api/editorial/rascunhos/${ID}`))).toBe(false);
  });
  it('só GET', () => {
    expect(ehRotaDeConteudo(req('https://projeto-celula.vercel.app/api/pregacoes', 'POST'))).toBe(false);
  });
  it('não pega páginas do app nem caminhos parecidos', () => {
    expect(ehRotaDeConteudo(req('https://projeto-celula.vercel.app/pregacoes'))).toBe(false);
    expect(ehRotaDeConteudo(req('https://projeto-celula.vercel.app/api/pregacoes-outra'))).toBe(false);
    expect(ehRotaDeConteudo(req('https://projeto-celula.vercel.app/x/api/pregacoes'))).toBe(false);
  });
  it('é autocontida (vai para dentro do sw.js via toString)', () => {
    const fonte = ehRotaDeConteudo.toString();
    expect(fonte).not.toMatch(/\b(import|require)\b/);
    const reconstruida = new Function(`return (${fonte})`)() as typeof ehRotaDeConteudo;
    expect(reconstruida(req('https://x.test/api/pregacoes'))).toBe(true);
  });
});
