import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppShell } from '../screens/AppShell';
import { Library } from '../screens/pregacoes/Library';
import { Catalogo as CatalogoQuebraGelos } from '../screens/quebraGelos/Catalogo';
import { Catalogo as CatalogoUtilitarios } from '../screens/utilitarios/Catalogo';
import { ComoUsar } from '../screens/comoUsar/ComoUsar';
import { Ajustes } from '../screens/ajustes/Ajustes';
import indexHtml from '../../index.html?raw';
import { violacoesAxe } from './axe';

let caminho = '/';
vi.mock('../router/Router', () => ({
  useRouter: () => ({ path: caminho }),
  navigate: vi.fn(),
  Link: ({ children, to, className, ...resto }: { children: React.ReactNode; to: string; className?: string }) => (
    <a href={to} className={className} {...resto}>
      {children}
    </a>
  ),
}));

const pregacao = (id: string, serie: string) => ({
  id,
  serie,
  data: '2026-11-08T00:00:00.000Z',
  tema: `Tema ${id}`,
  capitulo: null,
  pregador: 'Pastor Pedro Estrella',
  created_at: '2026-01-01',
  conteudo: { metadados: {}, banner_intro: { frase_sintese: `Frase ${id}` } },
});
const quebraGelo = (id: string, tipo: string) => ({
  id,
  nome: `Dinâmica ${id}`,
  tipo,
  utilitario: null,
  conteudo: tipo === 'utilitario' ? { utilitario_tipo: 'cronometro', icone: 'timer', descricao_curta: 'Conta o tempo.' } : { icone: 'drama', jogadores: { min: 3 }, regras: ['Passo um.'] },
  created_at: '2026-01-01',
  updated_at: '2026-01-01',
});

function responder(url: string) {
  if (url.includes('/pregacoes')) return [pregacao('a', 'Maranata'), pregacao('b', 'Avulsa')];
  if (url.includes('tipo=utilitario')) return [quebraGelo('u1', 'utilitario')];
  return [quebraGelo('j1', 'instrucional')];
}

/**
 * Regras de página inteira (uma região principal, um h1, nomes acessíveis, ordem
 * de títulos, rótulos de formulário) numa casca real. Pega no CI o que o axe
 * achou no navegador em 2026-12-30: telas sem <main> e sem <h1>.
 */
describe('acessibilidade das telas principais (axe)', () => {
  beforeEach(() => {
    // O jsdom não carrega o index.html: espelha o idioma e o título que ele declara (conferidos abaixo).
    document.documentElement.lang = /<html[^>]*lang="([^"]+)"/.exec(indexHtml)?.[1] ?? '';
    document.title = /<title>([^<]+)<\/title>/.exec(indexHtml)?.[1] ?? '';
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(JSON.stringify(responder(String(url))), { status: 200 })));
  });
  afterEach(() => vi.unstubAllGlobals());

  const casos: Array<[string, string, () => React.ReactElement, RegExp | string]> = [
    ['Biblioteca', '/', () => <Library />, 'Tema a'],
    ['Quebra-gelos', '/quebra-gelos', () => <CatalogoQuebraGelos />, 'Dinâmica j1'],
    ['Utilitários', '/utilitarios', () => <CatalogoUtilitarios />, 'Dinâmica u1'],
    ['Como usar', '/como-usar', () => <ComoUsar />, 'Ler uma pregação'],
    ['Ajustes de exibição', '/ajustes', () => <Ajustes />, 'Tamanho do texto'],
  ];

  it.each(casos)('%s: sem violações', async (_nome, rota, tela, esperado) => {
    caminho = rota;
    render(<AppShell>{tela()}</AppShell>);
    await screen.findAllByText(esperado);
    expect(await violacoesAxe()).toEqual([]);
  });

  it('o index.html declara idioma e título (WCAG 3.1.1 e 2.4.2)', () => {
    expect(/<html[^>]*lang="pt-BR"/.test(indexHtml)).toBe(true);
    expect(/<title>[^<]+<\/title>/.test(indexHtml)).toBe(true);
  });

  it('o viewport não trava o zoom (WCAG 1.4.4, público 50+)', () => {
    const viewport = /<meta name="viewport" content="([^"]+)"/.exec(indexHtml)?.[1] ?? '';
    expect(viewport).not.toMatch(/user-scalable\s*=\s*(no|0)|maximum-scale/);
  });

  it('o aviso de sem internet também fica dentro da região principal', async () => {
    caminho = '/';
    Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
    render(<AppShell><ComoUsar /></AppShell>);
    const aviso = screen.getByText(/Sem internet\. O que já foi baixado/);
    expect(aviso).toHaveAttribute('role', 'status');
    expect(screen.getByRole('main')).toContainElement(aviso);
    expect(await violacoesAxe()).toEqual([]);
    Object.defineProperty(navigator, 'onLine', { value: true, configurable: true });
  });
});
