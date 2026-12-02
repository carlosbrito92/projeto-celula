import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RouterProvider } from '../../router/Router';
import { AppShell } from '../AppShell';

describe('AppShell — barra de abas', () => {
  it('três abas com ícone Lucide (svg) e nome; a aba ativa leva aria-current', () => {
    render(
      <RouterProvider>
        <AppShell>
          <div />
        </AppShell>
      </RouterProvider>,
    );
    const barra = screen.getByRole('navigation', { name: 'Seções do app' });
    const links = within(barra).getAllByRole('link');
    expect(links.map((l) => l.textContent?.trim())).toEqual(['Pregações', 'Quebra-gelos', 'Utilitários']);
    for (const link of links) expect(link.querySelector('svg')).not.toBeNull();
    // rota inicial "/" = Pregações
    expect(links[0]).toHaveAttribute('aria-current', 'page');
    expect(links[1]).not.toHaveAttribute('aria-current');
  });

  it('na edição de uma pregação (/editorial/:id) a barra de abas some; no painel (/editorial) continua', () => {
    const montar = (caminho: string) => {
      window.history.pushState({}, '', caminho);
      return render(
        <RouterProvider>
          <AppShell>
            <div />
          </AppShell>
        </RouterProvider>,
      );
    };
    const edicao = montar('/editorial/abc-123');
    expect(screen.queryByRole('navigation', { name: 'Seções do app' })).toBeNull();
    edicao.unmount();
    montar('/editorial');
    expect(screen.getByRole('navigation', { name: 'Seções do app' })).toBeInTheDocument();
    window.history.pushState({}, '', '/');
  });
});
