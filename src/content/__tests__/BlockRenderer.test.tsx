import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BlockRenderer } from '../BlockRenderer';
import type { Bloco } from '../types';

describe('BlockRenderer', () => {
  it('renderiza paragrafo com palavra-chave em destaque', () => {
    render(
      <BlockRenderer
        bloco={{ tipo: 'paragrafo', texto: 'A **graça** salva.' }}
        secaoId="sec-1"
        blocoIndex={0}
      />,
    );
    expect(screen.getByText('graça')).toBeInTheDocument();
    expect(screen.getByText('graça').tagName).toBe('STRONG');
  });

  it('renderiza versiculo com texto e referência', () => {
    render(
      <BlockRenderer
        bloco={{ tipo: 'versiculo', referencia: 'João 3.16', texto: 'Porque Deus amou o mundo' }}
        secaoId="sec-1"
        blocoIndex={0}
      />,
    );
    expect(screen.getByText(/Porque Deus amou o mundo/)).toBeInTheDocument();
    expect(screen.getByText('João 3.16')).toBeInTheDocument();
  });

  it('renderiza callout', () => {
    render(
      <BlockRenderer
        bloco={{ tipo: 'callout', texto: 'Citação-chave.' }}
        secaoId="sec-1"
        blocoIndex={0}
      />,
    );
    expect(screen.getByText('Citação-chave.')).toBeInTheDocument();
  });

  it('renderiza frase_chave', () => {
    render(
      <BlockRenderer
        bloco={{ tipo: 'frase_chave', texto: 'Uma síntese.' }}
        secaoId="sec-1"
        blocoIndex={0}
      />,
    );
    expect(screen.getByText('Uma síntese.')).toBeInTheDocument();
  });

  it('renderiza lista com todos os itens', () => {
    render(
      <BlockRenderer
        bloco={{ tipo: 'lista', itens: ['Item um', 'Item dois'] }}
        secaoId="sec-1"
        blocoIndex={0}
      />,
    );
    expect(screen.getByText('Item um')).toBeInTheDocument();
    expect(screen.getByText('Item dois')).toBeInTheDocument();
  });

  it('delega componente_tema para o ComponenteTemaRenderer', () => {
    const bloco: Bloco = {
      tipo: 'componente_tema',
      variante: 'humor',
      dados: { texto: 'Uma piada.' },
    };
    render(<BlockRenderer bloco={bloco} secaoId="sec-1" blocoIndex={0} />);
    expect(screen.getByText('Uma piada.')).toBeInTheDocument();
  });

  describe('diagrama', () => {
    const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200"><rect width="400" height="200" fill="#222"/><text x="10" y="20">PAINEL</text></svg>';
    const diagrama = (extra: Partial<Extract<Bloco, { tipo: 'diagrama' }>> = {}): Bloco => ({
      tipo: 'diagrama',
      titulo: 'Painel: a linha do tempo',
      descricao: 'Painel com etapas.',
      svg: SVG,
      ...extra,
    });

    it('nasce recolhido, sem o svg no DOM', () => {
      const { container } = render(<BlockRenderer bloco={diagrama()} secaoId="sec-1" blocoIndex={0} />);
      const botao = screen.getByRole('button', { name: /Painel: a linha do tempo/ });
      expect(botao).toHaveAttribute('aria-expanded', 'false');
      expect(container.querySelector('[role="region"] svg')).toBeNull();
    });

    it('abre e recolhe no clique', () => {
      const { container } = render(<BlockRenderer bloco={diagrama()} secaoId="sec-1" blocoIndex={0} />);
      fireEvent.click(screen.getByRole('button', { name: /Painel: a linha do tempo/ }));
      const botao = screen.getByRole('button', { name: /Recolher painel/ });
      expect(botao).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('region', { name: 'Painel com etapas.' }).querySelector('svg')).not.toBeNull();
      fireEvent.click(botao);
      expect(container.querySelector('[role="region"]')).toBeNull();
      expect(screen.getByRole('button', { name: /Painel: a linha do tempo/ })).toHaveAttribute('aria-expanded', 'false');
    });

    it('colapsado: false nasce aberto', () => {
      render(<BlockRenderer bloco={diagrama({ colapsado: false })} secaoId="sec-1" blocoIndex={0} />);
      expect(screen.getByRole('region').querySelector('svg')).not.toBeNull();
    });

    it('não deixa script, on* nem url externa chegarem ao DOM', () => {
      const sujo = SVG.replace('<rect ', '<script>alert(1)</script><rect onclick="x()" ').replace('fill="#222"', 'fill="url(http://x.com/a)"');
      render(<BlockRenderer bloco={diagrama({ svg: sujo, colapsado: false })} secaoId="sec-1" blocoIndex={0} />);
      const regiao = screen.getByRole('region');
      expect(regiao.querySelector('script')).toBeNull();
      expect(regiao.querySelector('rect')?.getAttribute('onclick')).toBeNull();
      expect(regiao.querySelector('rect')?.getAttribute('fill')).toBeNull();
      expect(regiao.querySelector('text')?.textContent).toBe('PAINEL');
    });
  });
});
