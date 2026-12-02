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

  it('volta para "Como usar" e oferece e-mail e WhatsApp', () => {
    render(<Privacidade />);
    expect(screen.getByRole('link', { name: 'Voltar' })).toHaveAttribute('href', '/como-usar');
    expect(screen.getByRole('link', { name: CONTATO_PRIVACIDADE.email })).toHaveAttribute(
      'href',
      `mailto:${CONTATO_PRIVACIDADE.email}`,
    );
    expect(screen.getByText(new RegExp(CONTATO_PRIVACIDADE.whatsapp))).toBeInTheDocument();
  });

  it('explica o login dos líderes: Clerk, lista autorizada e nome público no GitHub', () => {
    render(<Privacidade />);
    const secao = screen.getByRole('heading', { level: 2, name: /Para quem edita conteúdo/ }).closest('section')!;
    expect(secao).toHaveTextContent(/Clerk/);
    expect(secao).toHaveTextContent(/lista de líderes autorizados/);
    expect(secao).toHaveTextContent(/GitHub/);
  });

  it('texto sem emoji e sem travessão', () => {
    const tudo = SECOES_PRIVACIDADE.flatMap((s) => [s.titulo, ...(s.paragrafos ?? []), ...(s.itens ?? [])]).join(' ');
    expect(tudo).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(tudo).not.toContain('—');
  });
});
