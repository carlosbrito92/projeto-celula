import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Ajustes } from '../Ajustes';
import { lerPreferencias, PREFERENCIAS_PADRAO } from '../../../acessibilidade/preferencias';

vi.mock('../../../router/Router', () => ({
  Link: ({ children, to, className }: { children: React.ReactNode; to: string; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

describe('Ajustes de exibição', () => {
  beforeEach(() => localStorage.clear());

  it('mostra as opções de tamanho e de cores, com o padrão marcado', () => {
    render(<Ajustes />);
    expect(screen.getByRole('heading', { level: 1, name: 'Ajustes de exibição' })).toBeInTheDocument();
    const tamanho = screen.getByRole('group', { name: 'Tamanho do texto' });
    expect(tamanho.querySelectorAll('input[type=radio]')).toHaveLength(4);
    expect(screen.getByRole('radio', { name: /Normal/ })).toBeChecked();
    expect(screen.getByRole('radio', { name: /Escura/ })).toBeChecked();
  });

  it('escolher grava na hora e avisa o resto do app', () => {
    render(<Ajustes />);
    fireEvent.click(screen.getByRole('radio', { name: /Máximo/ }));
    expect(lerPreferencias().tamanhoTexto).toBe('maximo');
    expect(screen.getByRole('radio', { name: /Máximo/ })).toBeChecked();
    fireEvent.click(screen.getByRole('radio', { name: /Alto contraste/ }));
    expect(lerPreferencias()).toEqual({ tamanhoTexto: 'maximo', aparencia: 'contraste' });
  });

  it('"Voltar ao padrão" só habilita depois de mudar algo e restaura as duas escolhas', () => {
    render(<Ajustes />);
    const voltar = screen.getByRole('button', { name: 'Voltar ao padrão' });
    expect(voltar).toBeDisabled();
    fireEvent.click(screen.getByRole('radio', { name: /Clara/ }));
    expect(voltar).toBeEnabled();
    fireEvent.click(voltar);
    expect(lerPreferencias()).toEqual(PREFERENCIAS_PADRAO);
  });

  it('volta para a Biblioteca', () => {
    render(<Ajustes />);
    expect(screen.getByRole('link', { name: 'Voltar' })).toHaveAttribute('href', '/');
  });
});
