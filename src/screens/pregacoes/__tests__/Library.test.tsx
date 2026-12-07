import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Library } from '../Library';

const navigate = vi.fn();
vi.mock('../../../router/Router', () => ({
  Link: ({ children, to, className, onClick }: { children: React.ReactNode; to: string; className?: string; onClick?: () => void }) => (
    <a
      href={to}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        onClick?.();
        navigate(to);
      }}
    >
      {children}
    </a>
  ),
}));

const linha = (id: string, serie: string, data: string | null, capitulo: string | null = null) => ({
  id,
  serie,
  data,
  tema: `Tema ${id}`,
  capitulo,
  pregador: 'Pastor Pedro Estrella',
  created_at: '2026-01-01',
  conteudo: { metadados: {}, banner_intro: { frase_sintese: `Frase ${id}` } },
});

const DIA = /^Domingo, 8 de novembro/;

const API = [
  linha('m1', 'Maranata', '2026-11-08T00:00:00.000Z', 'Capítulo 1'),
  linha('s1', 'Uma Vez Salvo', '2026-08-23T00:00:00.000Z', 'Capítulo 1'),
  linha('s2', 'Uma Vez Salvo', '2026-08-30T00:00:00.000Z', 'Capítulo 2'),
  linha('a1', 'Avulsa', '2026-04-21T00:00:00.000Z'),
];

describe('Página inicial', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    navigate.mockClear();
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(API), { status: 200 })));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('destaque do dia, faixa da série com capítulos em ordem e faixa de avulsas', async () => {
    render(<Library />);
    const destaque = await screen.findByRole('region', { name: DIA });
    expect(within(destaque).getByText('Tema m1')).toBeInTheDocument();
    expect(within(destaque).getByText('Frase m1')).toBeInTheDocument();

    const serie = screen.getByRole('region', { name: 'Uma Vez Salvo' });
    const titulos = within(serie).getAllByText(/^Tema s/).map((el) => el.textContent);
    expect(titulos).toEqual(['Tema s1', 'Tema s2']);
    expect(within(serie).getByText('Cap. 1')).toBeInTheDocument();
    expect(within(serie).getAllByText('Pr. Pedro Estrella · 23 ago 2026')).toHaveLength(1);

    const avulsas = screen.getByRole('region', { name: 'Mensagens avulsas' });
    expect(within(avulsas).getByText('Tema a1')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Outras mensagens' })).toBeNull();
    expect(screen.queryByRole('region', { name: 'Continuar lendo' })).toBeNull();
  });

  it('ícone "?" no cabeçalho abre a tela Como usar', async () => {
    render(<Library />);
    fireEvent.click(screen.getByRole('link', { name: 'Como usar' }));
    expect(navigate).toHaveBeenCalledWith('/como-usar');
  });

  it('chip de série mostra só ela, em ordem; "Todas" volta', async () => {
    render(<Library />);
    await screen.findByRole('region', { name: DIA });
    fireEvent.click(screen.getByRole('button', { name: 'Uma Vez Salvo' }));
    expect(screen.getByRole('button', { name: 'Uma Vez Salvo' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('region', { name: DIA })).toBeNull();
    expect(screen.getAllByText(/^Tema /).map((el) => el.textContent)).toEqual(['Tema s1', 'Tema s2']);

    fireEvent.click(screen.getByRole('button', { name: 'Todas' }));
    expect(screen.getByRole('region', { name: DIA })).toBeInTheDocument();
  });

  it('"N mensagens" da faixa abre a série', async () => {
    render(<Library />);
    fireEvent.click(await screen.findByRole('button', { name: '2 mensagens →' }));
    expect(screen.getByRole('heading', { name: 'Uma Vez Salvo' })).toBeInTheDocument();
  });

  it('busca mostra resultados e ignora o filtro', async () => {
    render(<Library />);
    await screen.findByRole('region', { name: DIA });
    fireEvent.change(screen.getByLabelText('Buscar'), { target: { value: 'tema a1' } });
    expect(screen.getByText('1 resultado')).toBeInTheDocument();
    expect(screen.getByText('Tema a1')).toBeInTheDocument();
  });

  it('continuar lendo: mostra o progresso e marca a retomada ao clicar', async () => {
    localStorage.setItem('celula:leitura:ultima', JSON.stringify({ id: 's1', progresso: 62, pontoId: 'p4', ponto: 4, totalPontos: 7 }));
    render(<Library />);
    const continuar = await screen.findByRole('region', { name: 'Continuar lendo' });
    expect(within(continuar).getByRole('progressbar', { name: '62% lido' })).toBeInTheDocument();
    expect(within(continuar).getByText('62% lido · ponto 4 de 7')).toBeInTheDocument();
    fireEvent.click(within(continuar).getByText('Tema s1'));
    expect(navigate).toHaveBeenCalledWith('/pregacoes/s1');
    expect(sessionStorage.getItem('celula:leitura:retomar')).toBe('s1');
  });

  it('continuar lendo some quando a leitura terminou ou a pregação não existe mais', async () => {
    localStorage.setItem('celula:leitura:ultima', JSON.stringify({ id: 's1', progresso: 97, pontoId: null, ponto: 7, totalPontos: 7 }));
    const { unmount } = render(<Library />);
    await screen.findByRole('region', { name: DIA });
    expect(screen.queryByRole('region', { name: 'Continuar lendo' })).toBeNull();
    unmount();
    localStorage.setItem('celula:leitura:ultima', JSON.stringify({ id: 'sumiu', progresso: 40 }));
    render(<Library />);
    await screen.findByRole('region', { name: DIA });
    expect(screen.queryByRole('region', { name: 'Continuar lendo' })).toBeNull();
  });

  describe('duas mensagens no mesmo dia', () => {
    const NOITE = linha('a3', 'Avulsa', '2026-12-06T00:00:00.000Z');
    const MANHA = linha('a2', 'Avulsa', '2026-12-06T00:00:00.000Z');
    const DIA_6 = /^Domingo, 6 de dezembro/;

    beforeEach(() => {
      vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify([...API, NOITE, MANHA]), { status: 200 })));
    });

    it('as duas viram destaque no mesmo bloco, com a data como título, e não se repetem embaixo', async () => {
      render(<Library />);
      const destaque = await screen.findByRole('region', { name: DIA_6 });
      expect(within(destaque).getByText('Tema a3')).toBeInTheDocument();
      expect(within(destaque).getByText('Tema a2')).toBeInTheDocument();
      expect(screen.getAllByText('Tema a3')).toHaveLength(1);
      expect(screen.getAllByText('Tema a2')).toHaveLength(1);
    });

    it('a mensagem da série fica na faixa de avulsas com o nome da série, e a avulsa antiga junto', async () => {
      render(<Library />);
      await screen.findByRole('region', { name: DIA_6 });
      const avulsas = screen.getByRole('region', { name: 'Mensagens avulsas' });
      expect(within(avulsas).getAllByText(/^Tema /).map((el) => el.textContent)).toEqual(['Tema m1', 'Tema a1']);
      expect(within(avulsas).getByText('Maranata · Cap. 1')).toBeInTheDocument();
    });

    it('continuar lendo de uma mensagem do destaque mostra o progresso no próprio card, sem bloco separado', async () => {
      localStorage.setItem('celula:leitura:ultima', JSON.stringify({ id: 'a3', progresso: 55, pontoId: 'p3', ponto: 3, totalPontos: 5 }));
      render(<Library />);
      const destaque = await screen.findByRole('region', { name: DIA_6 });
      expect(within(destaque).getByRole('progressbar', { name: '55% lido' })).toBeInTheDocument();
      expect(within(destaque).getByText('55% lido · ponto 3 de 5')).toBeInTheDocument();
      expect(screen.queryByRole('region', { name: 'Continuar lendo' })).toBeNull();
      fireEvent.click(within(destaque).getByText('Tema a3'));
      expect(navigate).toHaveBeenCalledWith('/pregacoes/a3');
      expect(sessionStorage.getItem('celula:leitura:retomar')).toBe('a3');
    });

    it('continuar lendo de uma mensagem fora do destaque continua no bloco próprio', async () => {
      localStorage.setItem('celula:leitura:ultima', JSON.stringify({ id: 's1', progresso: 40, pontoId: null, ponto: 2, totalPontos: 7 }));
      render(<Library />);
      await screen.findByRole('region', { name: DIA_6 });
      expect(screen.getByRole('region', { name: 'Continuar lendo' })).toBeInTheDocument();
    });
  });
});
