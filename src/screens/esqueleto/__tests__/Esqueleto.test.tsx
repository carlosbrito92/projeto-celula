import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EsqueletoBiblioteca, EsqueletoCatalogo } from '../Esqueleto';
import css from '../Esqueleto.module.css?raw';

describe('Esqueleto', () => {
  it('anuncia o carregamento uma vez, com texto real, e esconde os blocos', () => {
    const { container } = render(<EsqueletoCatalogo rotulo="Carregando utilitários" quantidade={3} />);
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-busy', 'true');
    expect(status).toHaveTextContent('Carregando utilitários');
    expect(container.querySelector('[aria-hidden="true"]')?.children[0].children).toHaveLength(3);
  });

  it('esqueleto da Biblioteca também é um status com rótulo', () => {
    render(<EsqueletoBiblioteca rotulo="Carregando pregações" />);
    expect(screen.getByRole('status')).toHaveTextContent('Carregando pregações');
  });

  it('pulsa só com prefers-reduced-motion: no-preference e só aparece após 300ms', () => {
    expect(css).toMatch(/@media \(prefers-reduced-motion: no-preference\)\s*\{\s*\.bloco\s*\{[^}]*animation:\s*pulsar/);
    expect(css).toMatch(/animation:\s*surgir[^;]*0\.3s/);
  });
});
