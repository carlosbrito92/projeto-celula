import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { novaPregacao, type Conteudo } from '../../../editorial/modelo';
import { definirCaminho, idCampo } from '../../../editorial/caminho';
import { Editor } from '../Editor';

const navigate = vi.fn();
vi.mock('../../../router/Router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => <a href={to}>{children}</a>,
  useRouter: () => ({ navigate, path: '/editorial/r1' }),
}));

const sessao = { carregado: true, entrou: true };
const acessoFixo = async () => 'token-bom'; // estável, como o hook real
vi.mock('../../../editorial/acesso', () => ({
  useAcessoEditorial: () => ({ carregado: sessao.carregado, entrou: sessao.entrou, acesso: acessoFixo, sair: async () => {} }),
}));

function pronta(): Conteudo {
  let c = novaPregacao();
  c = definirCaminho(c, ['metadados', 'serie'], 'Avulsa');
  c = definirCaminho(c, ['metadados', 'tema'], 'Fé que move');
  c = definirCaminho(c, ['banner_intro', 'frase_sintese'], 'A fé move.');
  c = definirCaminho(c, ['mapa_pontos', 0, 'titulo'], 'Primeiro');
  c = definirCaminho(c, ['secoes', 0, 'corpo', 0, 'texto'], 'Texto do ponto.');
  return c;
}

interface Estado {
  conteudo: unknown;
  versao: number;
  arquivo: string | null;
  conflito?: boolean;
}

/** Servidor falso de rascunhos + publicação, guardando cada chamada. */
function servidor(inicial: Estado) {
  const estado = { ...inicial };
  const chamadas: { metodo: string; url: string; corpo?: Record<string, unknown> }[] = [];
  const json = (status: number, corpo: unknown) => new Response(JSON.stringify(corpo), { status });
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: RequestInit) => {
      const metodo = init?.method ?? 'GET';
      const corpo = init?.body ? JSON.parse(String(init.body)) : undefined;
      chamadas.push({ metodo, url, corpo });
      if (url.endsWith('/publicar')) {
        return json(200, { ok: true, prUrl: 'https://gh/pr/5', prNumero: 5, prNovo: !corpo.arquivo, arquivo: corpo.arquivo ?? 'fe-que-move.json' });
      }
      if (metodo === 'GET') return json(200, { id: 'r1', tema: '', atualizado_em: 't', ...estado });
      if (metodo === 'PUT') {
        if (estado.conflito || corpo.versao !== estado.versao) return json(409, { erro: 'mudou', versaoAtual: estado.versao });
        estado.conteudo = corpo.conteudo;
        estado.versao += 1;
        estado.arquivo = corpo.arquivo ?? estado.arquivo;
        return json(200, { id: 'r1', tema: '', atualizado_em: 't', versao: estado.versao, arquivo: estado.arquivo });
      }
      return json(500, {});
    }),
  );
  return { estado, chamadas };
}

describe('Editor guiado', () => {
  beforeEach(() => {
    localStorage.clear();
    sessao.carregado = true;
    sessao.entrou = true;
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('sem sessão: volta para o painel', () => {
    sessao.entrou = false;
    servidor({ conteudo: {}, versao: 1, arquivo: null });
    render(<Editor id="r1" />);
    expect(navigate).toHaveBeenCalledWith('/editorial');
  });

  it('edição vira autosave no servidor com a versão atual', async () => {
    const { estado, chamadas } = servidor({ conteudo: novaPregacao(), versao: 1, arquivo: null });
    render(<Editor id="r1" />);
    fireEvent.change(await screen.findByLabelText(/Tema \(título/), { target: { value: 'Graça' } });
    expect(screen.getByText('Alterações não salvas')).toBeInTheDocument();
    await act(async () => vi.advanceTimersByTime(5000));
    await waitFor(() => expect(screen.getByText('Salvo')).toBeInTheDocument());
    const put = chamadas.find((c) => c.metodo === 'PUT');
    expect(put?.corpo).toMatchObject({ versao: 1 });
    expect((estado.conteudo as Conteudo).metadados.tema).toBe('Graça');
    expect(localStorage.getItem('celula:editorial:rascunho:r1')).toBeNull();
  });

  it('enviar incompleto: não chama o servidor, lista pendências e leva ao campo', async () => {
    const { chamadas } = servidor({ conteudo: novaPregacao(), versao: 1, arquivo: null });
    render(<Editor id="r1" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Enviar para revisão' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Faltam \d+ ajuste/);
    expect(chamadas.some((c) => c.url.endsWith('/publicar'))).toBe(false);
    const item = screen.getByRole('button', { name: /Dados gerais › tema/ });
    fireEvent.click(item);
    expect(document.activeElement).toBe(screen.getByLabelText(/Tema \(título/));
  });

  it('enviar pronta: publica sem arquivo, grava o arquivo no rascunho e o próximo envio é correção', async () => {
    const { estado, chamadas } = servidor({ conteudo: pronta(), versao: 1, arquivo: null });
    render(<Editor id="r1" />);
    expect(await screen.findByText('Pronta para enviar')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Enviar para revisão' }));
    expect(await screen.findByText(/Enviado para revisão/)).toBeInTheDocument();

    const pub = chamadas.find((c) => c.url.endsWith('/publicar'));
    expect(pub?.corpo).not.toHaveProperty('arquivo');
    const enviada = pub?.corpo?.pregacao as Conteudo;
    expect(enviada.metadados).toEqual({ serie: 'Avulsa', tema: 'Fé que move' }); // opcionais vazios saem
    expect(enviada.secoes[0].titulo).toBe('Primeiro'); // herdou o título do índice
    await waitFor(() => expect(estado.arquivo).toBe('fe-que-move.json'));

    fireEvent.click(screen.getByRole('button', { name: 'Enviar correção' }));
    await waitFor(() => expect(chamadas.filter((c) => c.url.endsWith('/publicar'))).toHaveLength(2));
    expect(chamadas.filter((c) => c.url.endsWith('/publicar'))[1].corpo).toMatchObject({ arquivo: 'fe-que-move.json' });
  });

  it('conflito de versão: avisa e não sobrescreve; "Usar a versão salva" recarrega', async () => {
    const s = servidor({ conteudo: pronta(), versao: 1, arquivo: null, conflito: true });
    render(<Editor id="r1" />);
    fireEvent.change(await screen.findByLabelText(/Tema \(título/), { target: { value: 'Minha versão' } });
    await act(async () => vi.advanceTimersByTime(5000));
    expect(await screen.findByText('Conflito de versão')).toBeInTheDocument();
    s.estado.conflito = false;
    fireEvent.click(screen.getByRole('button', { name: 'Usar a versão salva' }));
    await waitFor(() => expect(screen.getByLabelText(/Tema \(título/)).toHaveValue('Fé que move'));
    expect(screen.getByText('Salvo')).toBeInTheDocument();
  });

  it('recupera alterações locais não salvas da mesma versão', async () => {
    const local = definirCaminho(pronta(), ['metadados', 'tema'], 'Editado offline');
    localStorage.setItem('celula:editorial:rascunho:r1', JSON.stringify({ versao: 3, conteudo: local }));
    servidor({ conteudo: pronta(), versao: 3, arquivo: null });
    render(<Editor id="r1" />);
    expect(await screen.findByText(/Recuperamos alterações/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Tema \(título/)).toHaveValue('Editado offline');
  });

  it('cache local de versão antiga é descartado (servidor mais novo vence)', async () => {
    const local = definirCaminho(pronta(), ['metadados', 'tema'], 'Velho');
    localStorage.setItem('celula:editorial:rascunho:r1', JSON.stringify({ versao: 1, conteudo: local }));
    servidor({ conteudo: pronta(), versao: 2, arquivo: null });
    render(<Editor id="r1" />);
    expect(await screen.findByLabelText(/Tema \(título/)).toHaveValue('Fé que move');
    expect(localStorage.getItem('celula:editorial:rascunho:r1')).toBeNull();
  });

  it('adicionar ponto e bloco pela interface', async () => {
    servidor({ conteudo: pronta(), versao: 1, arquivo: null });
    render(<Editor id="r1" />);
    fireEvent.click(await screen.findByRole('button', { name: '+ Adicionar ponto' }));
    expect(screen.getAllByLabelText(/Título do ponto/)).toHaveLength(2);
    const select = screen.getAllByLabelText('Adicionar bloco')[1];
    fireEvent.change(select, { target: { value: 'versiculo' } });
    fireEvent.click(within(select.parentElement as HTMLElement).getByRole('button', { name: 'Adicionar' }));
    expect(screen.getAllByLabelText(/^Referência\s*\*?$/)).toHaveLength(1);
    expect(screen.getByLabelText(/Texto bíblico/)).toBeInTheDocument();
  });

  it('inserir bloco no meio do ponto, antes do parágrafo existente', async () => {
    servidor({ conteudo: pronta(), versao: 1, arquivo: null });
    render(<Editor id="r1" />);
    fireEvent.click((await screen.findAllByRole('button', { name: '+ Inserir bloco aqui' }))[0]);
    fireEvent.change(screen.getByLabelText('Tipo do bloco'), { target: { value: 'versiculo' } });
    fireEvent.click(screen.getByRole('button', { name: 'Inserir' }));
    expect(document.getElementById('campo-secoes-0-corpo-0-')?.textContent).toContain('Versículo');
    expect(document.getElementById('campo-secoes-0-corpo-1-')?.textContent).toContain('Parágrafo');
    expect(screen.queryByLabelText('Tipo do bloco')).toBeNull();
  });

  it('remover bloco com texto pede confirmação; bloco vazio sai direto', async () => {
    servidor({ conteudo: pronta(), versao: 1, arquivo: null });
    render(<Editor id="r1" />);
    fireEvent.click((await screen.findAllByRole('button', { name: 'Remover bloco' }))[0]);
    expect(screen.getByText('Remover este bloco e o texto dele?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.getByDisplayValue('Texto do ponto.')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Remover bloco' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Remover' }));
    expect(screen.queryByDisplayValue('Texto do ponto.')).toBeNull();

    const select = screen.getAllByLabelText('Adicionar bloco')[0];
    fireEvent.change(select, { target: { value: 'lista' } });
    fireEvent.click(within(select.parentElement as HTMLElement).getByRole('button', { name: 'Adicionar' }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Remover bloco' })[0]);
    expect(screen.queryByText('Remover este bloco e o texto dele?')).toBeNull();
    expect(screen.queryAllByRole('button', { name: 'Remover bloco' })).toHaveLength(0);
  });

  it('um título por ponto; título diferente na leitura só quando pedido', async () => {
    servidor({ conteudo: pronta(), versao: 1, arquivo: null });
    render(<Editor id="r1" />);
    expect(await screen.findByLabelText(/Título do ponto/)).toHaveValue('Primeiro');
    expect(screen.queryByLabelText(/Título dentro da leitura/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Usar outro título dentro da leitura' }));
    fireEvent.change(screen.getByLabelText(/Título dentro da leitura/), { target: { value: 'Primeiro ponto, por extenso' } });
    fireEvent.click(screen.getByRole('button', { name: 'Usar o mesmo título na leitura' }));
    expect(screen.queryByLabelText(/Título dentro da leitura/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Usar outro título dentro da leitura' }));
    expect(screen.getByLabelText(/Título dentro da leitura/)).toHaveValue('');
  });

  it('rascunho com título diferente na leitura já abre mostrando o campo', async () => {
    const c = definirCaminho(pronta(), ['secoes', 0, 'titulo'], 'Outro');
    servidor({ conteudo: c, versao: 1, arquivo: null });
    render(<Editor id="r1" />);
    expect(await screen.findByLabelText(/Título dentro da leitura/)).toHaveValue('Outro');
  });

  it('copiar JSON entrega o JSON limpo, igual ao que seria enviado', async () => {
    const escrever = vi.fn(async (_texto: string) => undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText: escrever } });
    servidor({ conteudo: pronta(), versao: 1, arquivo: null });
    render(<Editor id="r1" />);
    fireEvent.click(await screen.findByText('Copiar ou baixar o JSON'));
    fireEvent.click(screen.getByRole('button', { name: 'Copiar JSON' }));
    await screen.findByText('JSON copiado.');
    const copiado = JSON.parse(escrever.mock.calls[0][0]);
    expect(copiado.metadados).toEqual({ serie: 'Avulsa', tema: 'Fé que move' });
    expect(copiado.secoes[0].titulo).toBe('Primeiro');
  });

  it('prévia mostra a leitura do JSON que seria enviado e acompanha a edição', async () => {
    servidor({ conteudo: pronta(), versao: 1, arquivo: null });
    render(<Editor id="r1" />);
    fireEvent.click(await screen.findByRole('button', { name: /Prévia/ }));
    const previa = screen.getByRole('dialog', { name: 'Prévia da leitura' });
    expect(within(previa).getByText('A fé move.')).toBeInTheDocument();
    expect(within(previa).getByText('Primeiro', { selector: '[class*="secaoTitulo"]' })).toBeInTheDocument(); // título herdado do índice
    expect(within(previa).getByText('Texto do ponto.')).toBeInTheDocument();

    fireEvent.change(screen.getByDisplayValue('Texto do ponto.'), { target: { value: 'Texto **forte** do ponto.' } });
    await waitFor(() => expect(within(previa).getByText('forte').tagName).toBe('STRONG'));

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Prévia da leitura' })).toBeNull();
  });

  it('botão N põe a seleção em negrito e mostra a prévia', async () => {
    servidor({ conteudo: pronta(), versao: 1, arquivo: null });
    render(<Editor id="r1" />);
    const area = (await screen.findAllByLabelText(/^Texto\s*\*?$/))[0] as HTMLTextAreaElement;
    area.setSelectionRange(0, 5); // "Texto"
    fireEvent.click(screen.getAllByRole('button', { name: 'Negrito' })[0]);
    expect(area.value).toBe('**Texto** do ponto.');
    expect(screen.getByText('Como fica:').parentElement?.querySelector('strong')).toHaveTextContent('Texto');
  });

  it('"Ver exemplo" mostra onde aparece e o trecho real com a pregação de origem', async () => {
    servidor({ conteudo: pronta(), versao: 1, arquivo: null });
    render(<Editor id="r1" />);
    await screen.findByText('Dados gerais', { selector: 'summary' });
    const campo = screen.getByLabelText(/Frase-síntese/).closest('div')!;
    fireEvent.click(within(campo).getByRole('button', { name: 'Ver exemplo' }));
    expect(within(campo).getByText(/primeira coisa que o leitor lê/)).toBeInTheDocument();
    expect(within(campo).getByText('De “Uma Igreja de Joelhos”')).toBeInTheDocument();
  });

  it('índice mostra pendências por parte e "Recolher tudo" fecha os grupos', async () => {
    servidor({ conteudo: novaPregacao(), versao: 1, arquivo: null });
    render(<Editor id="r1" />);
    const indice = await screen.findByRole('navigation', { name: 'Índice do rascunho' });
    expect(within(indice).getByRole('button', { name: /Dados gerais\s*faltam 2/ })).toBeInTheDocument();
    expect(within(indice).getByRole('button', { name: /Resumo do líder\s*opcional/ })).toBeInTheDocument();
    fireEvent.click(within(indice).getByRole('button', { name: 'Recolher tudo' }));
    expect(document.querySelectorAll('details[open]')).toHaveLength(0);
    fireEvent.click(within(indice).getByRole('button', { name: /Abertura/ }));
    expect(document.querySelectorAll('details[open]')).toHaveLength(1);
  });

  describe('layout por largura', () => {
    afterEach(() => {
      vi.unstubAllGlobals();
      vi.restoreAllMocks(); // desfaz o spy de getBoundingClientRect
    });

    it('celular e tablet: índice recolhido com resumo de pendências; o botão da barra abre e "Recolher tudo" não o fecha', async () => {
      servidor({ conteudo: novaPregacao(), versao: 1, arquivo: null });
      render(<Editor id="r1" />);
      const indice = await screen.findByRole('navigation', { name: 'Índice do rascunho' });
      const detalhes = indice.querySelector('details[data-indice]') as HTMLDetailsElement;
      expect(detalhes).not.toBeNull();
      expect(detalhes.open).toBe(false);
      expect(within(indice).getByText(/pendências?$/)).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Índice' }));
      expect(detalhes.open).toBe(true);
      fireEvent.click(within(indice).getByRole('button', { name: 'Recolher tudo' }));
      expect(detalhes.open).toBe(true);
    });

    it('tela larga: o índice marca a parte que está sendo lida ao rolar (aria-current="location")', async () => {
      vi.stubGlobal('matchMedia', (consulta: string) => ({
        matches: consulta.includes('min-width: 1100px'),
        media: consulta,
        addEventListener: () => {},
        removeEventListener: () => {},
      }));
      // topo de cada parte na janela: simula a página rolada até o "Ponto 1"
      const topos: Record<string, number> = { [idCampo('metadados')]: -900, [idCampo('banner_intro')]: -400, [idCampo('secoes[0]')]: 120 };
      const original = Element.prototype.getBoundingClientRect;
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
        const top = topos[this.id] ?? 5000;
        return { ...original.call(this), top, bottom: top + 400, y: top } as DOMRect;
      });
      servidor({ conteudo: novaPregacao(), versao: 1, arquivo: null });
      render(<Editor id="r1" />);
      const indice = await screen.findByRole('navigation', { name: 'Índice do rascunho' });
      await waitFor(() => expect(within(indice).getByRole('button', { name: /^1 ·|Ponto/ })).toHaveAttribute('aria-current', 'location'));
      expect(within(indice).getByRole('button', { name: /Dados gerais/ })).not.toHaveAttribute('aria-current');

      // rola até o resumo do líder: a marca muda
      topos[idCampo('secoes[0]')] = -800;
      topos[idCampo('resumo_lider')] = 90;
      act(() => {
        window.dispatchEvent(new Event('scroll'));
      });
      await waitFor(() => expect(within(indice).getByRole('button', { name: /Resumo do líder/ })).toHaveAttribute('aria-current', 'location'));
      expect(within(indice).queryAllByRole('button', { current: 'location' })).toHaveLength(1);
    });

    it('celular e tablet: o índice recolhido não marca parte nenhuma', async () => {
      servidor({ conteudo: novaPregacao(), versao: 1, arquivo: null });
      render(<Editor id="r1" />);
      const indice = await screen.findByRole('navigation', { name: 'Índice do rascunho' });
      expect(indice.querySelector('[aria-current]')).toBeNull();
    });

    it('tela larga (1100px+): índice fixo na lateral, sempre visível, e a barra não repete o botão Índice', async () => {
      vi.stubGlobal('matchMedia', (consulta: string) => ({
        matches: consulta.includes('min-width: 1100px'),
        media: consulta,
        addEventListener: () => {},
        removeEventListener: () => {},
      }));
      servidor({ conteudo: novaPregacao(), versao: 1, arquivo: null });
      render(<Editor id="r1" />);
      const indice = await screen.findByRole('navigation', { name: 'Índice do rascunho' });
      expect(indice.closest('aside')).not.toBeNull();
      expect(indice.querySelector('details')).toBeNull();
      expect(screen.queryByRole('button', { name: 'Índice' })).toBeNull();

      // com a prévia aberta o editor ocupa metade da tela: o índice volta ao fluxo, recolhível
      fireEvent.click(screen.getByRole('button', { name: /Prévia/ }));
      const noFluxo = screen.getByRole('navigation', { name: 'Índice do rascunho' });
      expect(noFluxo.closest('aside')).toBeNull();
      expect(noFluxo.querySelector('details[data-indice]')).not.toBeNull();
    });
  });
});
