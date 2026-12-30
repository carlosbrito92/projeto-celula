import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PregacaoConteudo, PregacaoRow } from '../../../content/types';
import { Reading } from '../Reading';

const RESUMO_ID = 'resumo-final';

const conteudo: PregacaoConteudo = {
  metadados: {
    serie: 'Religião Tóxica',
    tema: 'A Graça Não É o Que Você Pensa',
    pregador: 'Pastor Pedro Estrella',
  },
  banner_intro: {
    contextualizacao: 'Segundo capítulo da série. No episódio anterior...',
    componente_tema: {
      variante: 'label_box',
      dados: {
        titulo: 'Antídoto',
        campos: [{ campo: 'Status', valor: 'Instável' }],
      },
    },
    frase_sintese: 'Frase de abertura.',
    versiculo_ancora: {
      referencia: 'Efésios 2.8-9 — Texto-âncora',
      texto: 'Porque pela graça sois salvos, mediante a fé.',
    },
    aviso_proxima_serie: {
      texto: 'A partir do próximo domingo, nova série.',
    },
  },
  mapa_pontos: [
    { id: 'bloco-0', numero: '·', titulo: 'Quem É a Graça?' },
    { id: 'bloco-1', numero: '01', titulo: 'A Lei Foi Feita Para Quem?' },
    { id: 'bloco-2', numero: '02', titulo: 'Ponto Não Desenvolvido', pendente: true },
  ],
  secoes: [
    {
      id: 'bloco-0',
      numero: '·',
      titulo: 'Quem É a Graça?',
      sec_eyebrow: 'Fundação',
      referencias: 'Efésios 2.8-9',
      corpo: [{ tipo: 'paragrafo', texto: 'A **graça** é uma pessoa.' }],
    },
    {
      id: 'bloco-1',
      numero: '01',
      titulo: 'A Lei Foi Feita Para Quem?',
      sec_eyebrow: 'Subtema 1',
      corpo: [{ tipo: 'paragrafo', texto: 'A Lei revela o pecado.' }],
    },
  ],
  resumo_final: [{ ponto: 'Resumo do ponto 1', versiculo_ancora: 'João 1.14' }],
  resumo_curto: {
    frase_tema: 'A graça é maior que a Lei.',
    pontos: ['Ponto resumido 1.', 'Ponto resumido 2.'],
    versiculo_chave: { referencia: 'Efésios 2.8-9', texto: 'Porque pela graça sois salvos.' },
  },
  resumo_lider: {
    frase_tema: 'A graça é maior que a Lei.',
    pontos: [
      { numero: 1, titulo: 'Ponto Um', resumo: 'Ponto resumido 1.', frase_chave: 'Frase chave 1' },
      { numero: 2, titulo: 'Ponto Dois', resumo: 'Ponto resumido 2.', frase_chave: 'Frase chave 2' },
    ],
    versiculo_chave: { referencia: 'Efésios 2.8-9', texto: 'Porque pela graça sois salvos.' },
  },
};

const pregacaoRow: PregacaoRow = {
  id: 'sermon-1',
  serie: 'Religião Tóxica',
  capitulo: 'Capítulo 2',
  tema: 'A Graça Não É o Que Você Pensa',
  data: '2026-07-26',
  pregador: 'Pastor Pedro Estrella',
  texto_base: 'Efésios 2.8-9',
  modo_origem: 'A',
  conteudo,
  created_at: '2026-07-26T00:00:00Z',
  updated_at: '2026-07-26T00:00:00Z',
};

vi.mock('../../../lib/api', () => ({
  apiGet: vi.fn(() => Promise.resolve(pregacaoRow)),
  apiGetItem: vi.fn(() => Promise.resolve(pregacaoRow)),
}));

const exportarPdfMock = vi.fn((_el: HTMLElement, _titulo: string, _ocultar: HTMLElement[]) => Promise.resolve());
vi.mock('../anotacoes/exportarPdf', () => ({
  exportarPdf: (el: HTMLElement, titulo: string, ocultar: HTMLElement[]) => exportarPdfMock(el, titulo, ocultar),
}));

vi.mock('../../../router/Router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}));

class FakeIntersectionObserver {
  static instancias: FakeIntersectionObserver[] = [];
  callback: (entries: Partial<IntersectionObserverEntry>[]) => void;
  observados: Element[] = [];

  constructor(callback: (entries: Partial<IntersectionObserverEntry>[]) => void) {
    this.callback = callback;
    FakeIntersectionObserver.instancias.push(this);
  }
  observe(el: Element) {
    this.observados.push(el);
  }
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }

  emitir(id: string, isIntersecting: boolean, intersectionRatio: number) {
    const target = this.observados.find((el) => el.id === id)!;
    this.callback([{ target, isIntersecting, intersectionRatio }]);
  }
}

describe('Reading', () => {
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {});
    FakeIntersectionObserver.instancias = [];
  });

  it('clicar num item do índice (#indice) rola para a seção certa via scrollIntoView', async () => {
    render(<Reading id="sermon-1" />);
    await screen.findByText('A Graça Não É o Que Você Pensa');

    const indice = document.getElementById('indice')!;
    const cardIndice = within(indice)
      .getByText('A Lei Foi Feita Para Quem?')
      .closest('button');
    expect(cardIndice).toBeTruthy();

    fireEvent.click(cardIndice!);

    const secaoAlvo = document.getElementById('bloco-1');
    expect(secaoAlvo).not.toBeNull();
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith(
      expect.objectContaining({ behavior: 'smooth', block: 'start' }),
    );
    expect((Element.prototype.scrollIntoView as ReturnType<typeof vi.fn>).mock.instances[0]).toBe(
      secaoAlvo,
    );
  });

  it('ponto pendente (mapa_pontos[].pendente): sem botão no índice e desabilitado na lista de tópicos', async () => {
    render(<Reading id="sermon-1" />);
    await screen.findByText('A Graça Não É o Que Você Pensa');

    // fechada, a lista não existe: só o índice em grade mostra o ponto, sem botão
    const noIndice = screen.getAllByText('Ponto Não Desenvolvido');
    expect(noIndice.length).toBe(1);
    expect(noIndice[0].closest('button')).toBeNull();

    fireEvent.click(within(screen.getByRole('navigation', { name: 'Tópicos' })).getByRole('button'));
    const dialogo = screen.getByRole('dialog', { name: 'Tópicos da mensagem' });
    const item = within(dialogo).getByText('Ponto Não Desenvolvido').closest('button')!;
    expect(item).toBeDisabled();

    const chamadasAntes = (Element.prototype.scrollIntoView as ReturnType<typeof vi.fn>).mock.calls.length;
    fireEvent.click(item);
    expect((Element.prototype.scrollIntoView as ReturnType<typeof vi.fn>).mock.calls.length).toBe(chamadasAntes);
  });

  it('renderiza título, badge de série e conteúdo das seções', async () => {
    render(<Reading id="sermon-1" />);
    await screen.findByText('A Graça Não É o Que Você Pensa');
    expect(screen.getAllByText('Religião Tóxica').length).toBeGreaterThan(0);
    expect(screen.getByText('Resumo do ponto 1')).toBeInTheDocument();
  });

  it('renderiza banner_intro.contextualizacao e banner_intro.componente_tema (label_box)', async () => {
    render(<Reading id="sermon-1" />);
    await screen.findByText('A Graça Não É o Que Você Pensa');
    expect(
      screen.getByText('Segundo capítulo da série. No episódio anterior...'),
    ).toBeInTheDocument();
    expect(screen.getByText('Antídoto')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Instável')).toBeInTheDocument();
  });

  it('renderiza banner_intro.versiculo_ancora entre a frase-síntese e o índice', async () => {
    render(<Reading id="sermon-1" />);
    await screen.findByText('A Graça Não É o Que Você Pensa');
    expect(
      screen.getByText('“Porque pela graça sois salvos, mediante a fé.”'),
    ).toBeInTheDocument();
    expect(screen.getByText('Efésios 2.8-9 — Texto-âncora')).toBeInTheDocument();
  });

  it('renderiza banner_intro.aviso_proxima_serie com ícone, perto do rodapé', async () => {
    render(<Reading id="sermon-1" />);
    await screen.findByText('A Graça Não É o Que Você Pensa');
    expect(
      screen.getByText('A partir do próximo domingo, nova série.'),
    ).toBeInTheDocument();
    expect(screen.getByText('✦')).toBeInTheDocument();
  });

  it('botão "Aa" cicla o tamanho de fonte de leitura', async () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    const { container } = render(<Reading id="sermon-1" />);
    await screen.findByText('A Graça Não É o Que Você Pensa');

    const wrapper = container.querySelector('[class*="wrapper"]') as HTMLElement;
    expect(wrapper.style.getPropertyValue('--leitura-escala')).toBe('1');

    const botaoFonte = screen.getByRole('button', { name: 'Ajustar tamanho da fonte de leitura' });
    fireEvent.click(botaoFonte);
    expect(wrapper.style.getPropertyValue('--leitura-escala')).toBe('1.15');

    fireEvent.click(botaoFonte);
    expect(wrapper.style.getPropertyValue('--leitura-escala')).toBe('1.3');

    fireEvent.click(botaoFonte);
    expect(wrapper.style.getPropertyValue('--leitura-escala')).toBe('1');

    vi.unstubAllGlobals();
  });

  it('seletor de tópicos: mostra a seção ativa e muda quando a seção com maior interseção muda', async () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    render(<Reading id="sermon-1" />);
    await screen.findByText('A Graça Não É o Que Você Pensa');
    await waitFor(() => expect(FakeIntersectionObserver.instancias.length).toBeGreaterThan(0));

    const seletor = within(screen.getByRole('navigation', { name: 'Tópicos' })).getByRole('button');
    expect(seletor).toHaveTextContent('1 de 2');
    expect(seletor).toHaveTextContent('Quem É a Graça?');

    act(() => {
      FakeIntersectionObserver.instancias[0].emitir('bloco-1', true, 0.8);
    });

    expect(seletor).toHaveTextContent('2 de 2');
    expect(seletor).toHaveTextContent('A Lei Foi Feita Para Quem?');

    vi.unstubAllGlobals();
  });

  it('lista de tópicos: sobe com todos os títulos, marca o atual, navega e fecha', async () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    render(<Reading id="sermon-1" />);
    await screen.findByText('A Graça Não É o Que Você Pensa');
    await waitFor(() => expect(FakeIntersectionObserver.instancias.length).toBeGreaterThan(0));
    act(() => {
      FakeIntersectionObserver.instancias[0].emitir('bloco-1', true, 0.8);
    });

    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Tópicos' })).getByRole('button'));

    const dialogo = screen.getByRole('dialog', { name: 'Tópicos da mensagem' });
    expect(within(dialogo).getByText('Quem É a Graça?')).toBeInTheDocument();
    expect(within(dialogo).getByText('Resumo final')).toBeInTheDocument();
    expect(within(dialogo).getByText('Versão resumida')).toBeInTheDocument();
    const atual = within(dialogo).getByText('A Lei Foi Feita Para Quem?').closest('button')!;
    expect(atual).toHaveAttribute('aria-current', 'true');

    fireEvent.click(within(dialogo).getByText('Quem É a Graça?'));
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => {
      const instancias = (Element.prototype.scrollIntoView as ReturnType<typeof vi.fn>).mock.instances as HTMLElement[];
      expect(instancias.some((el) => el.id === 'bloco-0')).toBe(true);
    });

    vi.unstubAllGlobals();
  });

  it('lista de tópicos: Esc fecha e "Versão resumida" abre o resumo', async () => {
    render(<Reading id="sermon-1" />);
    await screen.findByText('A Graça Não É o Que Você Pensa');
    const abrir = () =>
      fireEvent.click(within(screen.getByRole('navigation', { name: 'Tópicos' })).getByRole('button'));

    abrir();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();

    abrir();
    fireEvent.click(within(screen.getByRole('dialog')).getByText('Versão resumida'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('A graça é maior que a Lei.')).toBeInTheDocument();
  });

  it('nav inferior: avança/retrocede entre tópicos navegáveis e desabilita nas pontas', async () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    render(<Reading id="sermon-1" />);
    await screen.findByText('A Graça Não É o Que Você Pensa');
    await waitFor(() => expect(FakeIntersectionObserver.instancias.length).toBeGreaterThan(0));

    // ativo inicial = índice 0 (bloco-0) -> anterior desabilitado, próximo = bloco-1
    const anteriorBotao = screen.getByRole('button', { name: 'Tópico anterior' });
    const proximoBotao = screen.getByRole('button', { name: 'Próximo tópico' });
    expect(anteriorBotao).toBeDisabled();
    expect(proximoBotao).not.toBeDisabled();
    const navInferior = screen.getByRole('navigation', { name: 'Navegação entre tópicos' });
    expect(within(navInferior).getByText('A Lei Foi Feita Para Quem?')).toBeInTheDocument();

    fireEvent.click(proximoBotao);
    const alvoClicado = (Element.prototype.scrollIntoView as ReturnType<typeof vi.fn>).mock
      .instances[0] as HTMLElement;
    expect(alvoClicado.id).toBe('bloco-1');

    // simula chegar no último ponto navegável (resumo) -> próximo desabilita
    act(() => {
      FakeIntersectionObserver.instancias[0].emitir(RESUMO_ID, true, 1);
    });
    expect(screen.getByRole('button', { name: 'Próximo tópico' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Tópico anterior' })).not.toBeDisabled();

    vi.unstubAllGlobals();
  });

  it('botão "Ler versão resumida" abre o resumo_lider e "Ler a mensagem completa" volta para a leitura', async () => {
    render(<Reading id="sermon-1" />);
    await screen.findByText('A Graça Não É o Que Você Pensa');

    fireEvent.click(screen.getByRole('button', { name: /Ler versão resumida/ }));

    expect(screen.getByText('A graça é maior que a Lei.')).toBeInTheDocument();
    expect(screen.getByText('Ponto Um')).toBeInTheDocument();
    expect(screen.getByText('Ponto resumido 1.')).toBeInTheDocument();
    expect(screen.getByText('Frase chave 1')).toBeInTheDocument();
    expect(screen.getByText('"Porque pela graça sois salvos."')).toBeInTheDocument();
    expect(screen.getByText('Efésios 2.8-9')).toBeInTheDocument();
    expect(screen.queryByText('Índice')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Ler a mensagem completa' }));
    expect(screen.getByText('Índice')).toBeInTheDocument();
    expect(screen.queryByText('A graça é maior que a Lei.')).not.toBeInTheDocument();
  });

  it('seletor/nav inferior voltam a reagir ao scroll depois de fechar o resumo_curto (regressão)', async () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    render(<Reading id="sermon-1" />);
    await screen.findByText('A Graça Não É o Que Você Pensa');
    await waitFor(() => expect(FakeIntersectionObserver.instancias.length).toBeGreaterThan(0));
    const instanciasAntes = FakeIntersectionObserver.instancias.length;

    fireEvent.click(screen.getByRole('button', { name: /Ler versão resumida/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Ler a mensagem completa' }));

    // o conteúdo principal desmontou e remontou (overlay substituiu a árvore
    // inteira) — o observer antigo ficou preso aos nós removidos; um novo
    // precisa ter sido criado e anexado aos nós reais atuais.
    await waitFor(() =>
      expect(FakeIntersectionObserver.instancias.length).toBeGreaterThan(instanciasAntes),
    );
    const instanciaAtual =
      FakeIntersectionObserver.instancias[FakeIntersectionObserver.instancias.length - 1];
    expect(instanciaAtual.observados.some((el) => el.id === 'bloco-1')).toBe(true);

    const seletor = within(screen.getByRole('navigation', { name: 'Tópicos' })).getByRole('button');
    expect(seletor).toHaveTextContent('Quem É a Graça?');

    act(() => {
      instanciaAtual.emitir('bloco-1', true, 0.8);
    });

    expect(seletor).toHaveTextContent('A Lei Foi Feita Para Quem?');

    vi.unstubAllGlobals();
  });

  it('sem resumo_curto: nenhum botão de versão resumida aparece', async () => {
    const { apiGetItem } = await import('../../../lib/api');
    const semResumo = { ...conteudo, resumo_curto: undefined, resumo_lider: undefined };
    vi.mocked(apiGetItem).mockResolvedValueOnce({ ...pregacaoRow, conteudo: semResumo } as never);

    render(<Reading id="sermon-1" />);
    await screen.findByText('A Graça Não É o Que Você Pensa');
    expect(screen.queryByRole('button', { name: 'Ler versão resumida' })).not.toBeInTheDocument();
  });

  it('barra de progresso reflete a posição de scroll do documento', async () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      value: 1000,
      configurable: true,
    });
    Object.defineProperty(document.documentElement, 'clientHeight', {
      value: 500,
      configurable: true,
    });
    Object.defineProperty(document.documentElement, 'scrollTop', {
      value: 0,
      configurable: true,
      writable: true,
    });

    let rafCallback: FrameRequestCallback | null = null;
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      rafCallback = cb;
      return 1;
    });
    vi.stubGlobal('cancelAnimationFrame', () => {});

    const { container } = render(<Reading id="sermon-1" />);
    await screen.findByText('A Graça Não É o Que Você Pensa');

    act(() => {
      (document.documentElement as unknown as { scrollTop: number }).scrollTop = 250;
      window.dispatchEvent(new Event('scroll'));
      rafCallback?.(0);
    });

    const preenchimento = container.querySelector(
      '[class*="progressoPreenchimento"]',
    ) as HTMLElement;
    expect(preenchimento.style.width).toBe('50%');

    vi.unstubAllGlobals();
  });
});

describe('Reading — dicas de uso', () => {
  const DICA_AA = 'leitura-aa-v1';
  const DICA_ANOTACOES = 'leitura-anotacoes-v2';
  const vistas = () => JSON.parse(localStorage.getItem('celula:dicas-vistas') ?? '[]');
  const abrir = async () => {
    const r = render(<Reading id="sermon-1" />);
    await screen.findByText('A Graça Não É o Que Você Pensa');
    return r;
  };

  beforeEach(() => {
    localStorage.clear();
    exportarPdfMock.mockClear();
    vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {});
  });

  it('não aparece antes do conteúdo carregar', () => {
    render(<Reading id="sermon-1" />);
    expect(screen.getByText('Carregando…')).toBeInTheDocument();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('primeira abertura: dica do Aa; "Entendi" grava e esconde, sem puxar a próxima', async () => {
    await abrir();
    expect(screen.getByRole('status')).toHaveTextContent(/Aa/);
    fireEvent.click(screen.getByRole('button', { name: 'Entendi' }));
    expect(screen.queryByRole('status')).toBeNull();
    expect(vistas()).toEqual([DICA_AA]);
  });

  it('segunda abertura: dica das anotações; terceira: nenhuma', async () => {
    localStorage.setItem('celula:dicas-vistas', JSON.stringify([DICA_AA]));
    const r = await abrir();
    expect(screen.getByRole('status')).toHaveTextContent(/⋯/);
    fireEvent.click(screen.getByRole('button', { name: 'Entendi' }));
    r.unmount();
    await abrir();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('usar o Aa some com a dica do Aa', async () => {
    await abrir();
    fireEvent.click(screen.getByRole('button', { name: 'Ajustar tamanho da fonte de leitura' }));
    expect(screen.queryByRole('status')).toBeNull();
    expect(vistas()).toEqual([DICA_AA]);
  });

  it('ligar o modo de anotação (pelo menu ⋯) some com a dica das anotações', async () => {
    localStorage.setItem('celula:dicas-vistas', JSON.stringify([DICA_AA]));
    await abrir();
    fireEvent.click(screen.getByRole('button', { name: 'Mais opções' }));
    fireEvent.click(screen.getByRole('button', { name: 'Anotar no texto' }));
    expect(screen.queryByRole('status')).toBeNull();
    expect(vistas()).toContain(DICA_ANOTACOES);
  });

  it('abrir e fechar o resumo não traz de volta uma dica dispensada nem pula para a próxima', async () => {
    await abrir();
    fireEvent.click(screen.getByRole('button', { name: /Ler versão resumida/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Ler a mensagem completa' }));
    // não dispensada: continua lá depois da remontagem
    expect(screen.getByRole('status')).toHaveTextContent(/Aa/);

    fireEvent.click(screen.getByRole('button', { name: 'Entendi' }));
    fireEvent.click(screen.getByRole('button', { name: /Ler versão resumida/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Ler a mensagem completa' }));
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('fica dentro do header que o export de PDF oculta, fora do conteúdo anotável', async () => {
    await abrir();
    const dica = screen.getByRole('status');
    fireEvent.click(screen.getByRole('button', { name: 'Mais opções' }));
    fireEvent.click(screen.getByRole('button', { name: 'Exportar como PDF' }));
    await waitFor(() => expect(exportarPdfMock).toHaveBeenCalled());
    const ocultar = exportarPdfMock.mock.calls[0][2];
    expect(ocultar.some((el) => el.contains(dica))).toBe(true);
    const paragrafo = screen.getByText(/revela o pecado/);
    expect(ocultar.some((el) => el.contains(paragrafo))).toBe(false);
  });
});

describe('Reading — barra de leitura compacta', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {});
  });

  it('menu ⋯: anotações e PDF ficam dentro dele, não na barra', async () => {
    render(<Reading id="sermon-1" />);
    await screen.findByText('A Graça Não É o Que Você Pensa');
    expect(screen.queryByRole('button', { name: 'Anotar no texto' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Minhas anotações' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Mais opções' }));
    expect(screen.getByRole('button', { name: 'Anotar no texto' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Minhas anotações' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Exportar como PDF' })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('button', { name: 'Minhas anotações' })).toBeNull();
  });

  it('modo de anotação ligado: o botão ⋯ avisa e o item vira "Sair do modo de anotação"', async () => {
    render(<Reading id="sermon-1" />);
    await screen.findByText('A Graça Não É o Que Você Pensa');
    fireEvent.click(screen.getByRole('button', { name: 'Mais opções' }));
    fireEvent.click(screen.getByRole('button', { name: 'Anotar no texto' }));

    const botao = screen.getByRole('button', { name: 'Mais opções (modo de anotação ligado)' });
    fireEvent.click(botao);
    expect(screen.getByRole('button', { name: 'Sair do modo de anotação' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('título grande no corpo; a barra só o repete depois de rolar', async () => {
    render(<Reading id="sermon-1" />);
    const h1 = await screen.findByRole('heading', { level: 1, name: 'A Graça Não É o Que Você Pensa' });
    expect(h1).toBeInTheDocument();
    expect(screen.getAllByText('A Graça Não É o Que Você Pensa')).toHaveLength(1);

    act(() => {
      Object.defineProperty(window, 'scrollY', { value: 400, configurable: true });
      window.dispatchEvent(new Event('scroll'));
    });
    expect(screen.getAllByText('A Graça Não É o Que Você Pensa')).toHaveLength(2);
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
  });
});
