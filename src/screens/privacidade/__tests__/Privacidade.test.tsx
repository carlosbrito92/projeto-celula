import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Privacidade } from '../Privacidade';
import { CONTATO_PRIVACIDADE, SECOES_PRIVACIDADE } from '../privacidade';

vi.mock('../../../router/Router', () => ({
  Link: ({ children, to, className }: { children: React.ReactNode; to: string; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

describe('Privacidade', () => {
  it('mostra um título por seção', () => {
    render(<Privacidade />);
    expect(screen.getByRole('heading', { level: 1, name: 'Privacidade' })).toBeInTheDocument();
    SECOES_PRIVACIDADE.forEach((s) => {
      expect(screen.getByRole('heading', { level: 2, name: new RegExp(s.titulo) })).toBeInTheDocument();
    });
  });

  it('volta para "Como usar" e abre o contato em nova aba com rel seguro', () => {
    render(<Privacidade />);
    expect(screen.getByRole('link', { name: 'Voltar' })).toHaveAttribute('href', '/como-usar');
    const contato = screen.getByRole('link', { name: CONTATO_PRIVACIDADE.rotulo });
    expect(contato).toHaveAttribute('href', CONTATO_PRIVACIDADE.url);
    expect(contato).toHaveAttribute('rel', expect.stringContaining('noopener'));
  });

  it('texto sem emoji e sem travessão', () => {
    const tudo = SECOES_PRIVACIDADE.flatMap((s) => [s.titulo, ...(s.paragrafos ?? []), ...(s.itens ?? [])]).join(' ');
    expect(tudo).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(tudo).not.toContain('—');
  });
});
