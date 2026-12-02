import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Painel } from '../Painel';

const navigate = vi.fn();
vi.mock('../../../router/Router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => <a href={to}>{children}</a>,
  useRouter: () => ({ navigate, path: '/editorial' }),
}));

// Camada do Clerk trocada por uma sessão controlável (o SDK não roda no jsdom).
const sessao = { carregado: true, entrou: true, token: 'token-bom' as string | null };
const sairDoClerk = vi.fn(async () => {});
const acessoFixo = async () => sessao.token; // estável, como o hook real
vi.mock('../../../editorial/acesso', () => ({
  useAcessoEditorial: () => ({ carregado: sessao.carregado, entrou: sessao.entrou, acesso: acessoFixo, sair: sairDoClerk }),
}));
vi.mock('../EntradaEditorial', () => ({
  EntradaEditorial: ({ mensagem }: { mensagem?: string | null }) => (
    <div>
      <div>entrada-clerk</div>
      {mensagem && <div role="alert">{mensagem}</div>}
    </div>
  ),
}));

const rascunhos = [
  { id: 'r1', arquivo: null, tema: 'Fé que move', versao: 1, atualizado_em: '2026-11-10T12:00:00Z' },
  { id: 'r2', arquivo: 'graca.json', tema: 'Graça', versao: 3, atualizado_em: '2026-11-09T12:00:00Z' },
  { id: 'r3', arquivo: 'esperanca.json', tema: '', versao: 2, atualizado_em: '2026-11-08T12:00:00Z' },
];

/** Servidor falso: rascunhos exigem o token BOM; /pregacoes é público. */
function servidor() {
  const lista = [...rascunhos];
  const f = vi.fn(async (url: string, init?: RequestInit) => {
    if (url.endsWith('/api/pregacoes')) {
      return new Response(
        JSON.stringify([
          { id: 'p', tema: 'Esperança', serie: 'Avulsa', arquivo_origem: 'esperanca.json', conteudo: {} },
          { id: 'q', tema: 'Vida abundante', serie: 'Avulsa', arquivo_origem: 'vida-abundante.json', conteudo: {} },
        ]),
        { status: 200 },
      );
    }
    if (url.startsWith('https://raw.githubusercontent.com/')) {
      return new Response(JSON.stringify({ metadados: { serie: 'Avulsa', tema: 'Vida abundante' }, secoes: [] }), { status: 200 });
    }
    const auth = (init?.headers as Record<string, string> | undefined)?.Authorization;
    if (auth !== 'Bearer token-bom') return new Response(JSON.stringify({ erro: 'Sessão expirada. Entre de novo.' }), { status: 401 });
    if (init?.method === 'POST') {
      const { arquivo = null } = JSON.parse(String(init.body)) as { arquivo?: string };
      return new Response(JSON.stringify({ id: 'novo-id', arquivo, tema: '', versao: 1, atualizado_em: 't' }), { status: 201 });
    }
    if (init?.method === 'DELETE') {
      const id = url.split('/').pop();
      lista.splice(lista.findIndex((r) => r.id === id), 1);
      return new Response(null, { status: 204 });
    }
    return new Response(JSON.stringify({ rascunhos: lista }), { status: 200 });
  });
  vi.stubGlobal('fetch', f);
  return f;
}

describe('Painel Editorial', () => {
  beforeEach(() => {
    sessao.carregado = true;
    sessao.entrou = true;
    sessao.token = 'token-bom';
    navigate.mockClear();
    sairDoClerk.mockClear();
  });
  afterEach(() => vi.unstubAllGlobals());

  it('sem sessão: mostra a entrada e não chama o servidor', () => {
    const f = servidor();
    sessao.entrou = false;
    render(<Painel />);
    expect(screen.getByText('entrada-clerk')).toBeInTheDocument();
    expect(f).not.toHaveBeenCalled();
  });

  it('Clerk ainda carregando: espera, sem mostrar a entrada nem chamar o servidor', () => {
    const f = servidor();
    sessao.carregado = false;
    sessao.entrou = false;
    render(<Painel />);
    expect(screen.getByText('Carregando…')).toBeInTheDocument();
    expect(screen.queryByText('entrada-clerk')).not.toBeInTheDocument();
    expect(f).not.toHaveBeenCalled();
  });

  it('com sessão: lista rascunhos com status derivado, mandando o token no header', async () => {
    const f = servidor();
    render(<Painel />);
    expect(await screen.findByText('Fé que move')).toBeInTheDocument();
    expect(screen.getByText('Rascunho')).toBeInTheDocument();
    expect(screen.getByText('Em revisão')).toBeInTheDocument();
    expect(screen.getByText('Publicado')).toBeInTheDocument();
    expect(screen.getByText('Sem título')).toBeInTheDocument();
    const chamada = f.mock.calls.find(([url]) => String(url).endsWith('/editorial/rascunhos'));
    expect((chamada?.[1]?.headers as Record<string, string>).Authorization).toBe('Bearer token-bom');
  });

  it('servidor recusa a sessão (401): sai do Clerk e volta para a entrada com a mensagem', async () => {
    servidor();
    sessao.token = 'token-revogado';
    render(<Painel />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Sessão expirada');
    expect(screen.getByText('entrada-clerk')).toBeInTheDocument();
    expect(sairDoClerk).toHaveBeenCalled();
  });

  it('e-mail sem permissão (403 do servidor): mostra o motivo e oferece sair, sem sair sozinho', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        String(url).endsWith('/api/pregacoes')
          ? new Response('[]', { status: 200 })
          : new Response(JSON.stringify({ erro: 'Este e-mail não tem permissão para editar.' }), { status: 403 }),
      ),
    );
    render(<Painel />);
    expect(await screen.findByRole('alert')).toHaveTextContent('não tem permissão');
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument();
    expect(sairDoClerk).not.toHaveBeenCalled();
  });

  it('apagar pede confirmação antes de chamar DELETE', async () => {
    const f = servidor();
    render(<Painel />);
    await screen.findByText('Fé que move');

    fireEvent.click(screen.getAllByRole('button', { name: 'Apagar' })[0]);
    expect(f.mock.calls.some(([, init]) => init?.method === 'DELETE')).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar exclusão' }));
    await waitFor(() => expect(screen.queryByText('Fé que move')).not.toBeInTheDocument());
    expect(f.mock.calls.some(([url, init]) => init?.method === 'DELETE' && String(url).endsWith('/r1'))).toBe(true);
  });

  it('sair encerra a sessão do Clerk e mostra a entrada', async () => {
    servidor();
    render(<Painel />);
    await screen.findByText('Graça');
    fireEvent.click(screen.getByRole('button', { name: 'Sair' }));
    expect(sairDoClerk).toHaveBeenCalled();
    expect(screen.getByText('entrada-clerk')).toBeInTheDocument();
  });

  it('servidor fora do ar (500): oferece tentar de novo sem encerrar a sessão', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 500 })));
    render(<Painel />);
    expect(await screen.findByRole('alert')).toHaveTextContent('indisponível');
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
    expect(sairDoClerk).not.toHaveBeenCalled();
  });

  it('nova pregação cria rascunho no servidor e abre o editor', async () => {
    const f = servidor();
    render(<Painel />);
    await screen.findByText('Graça');
    fireEvent.click(screen.getByRole('button', { name: '+ Nova pregação' }));
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/editorial/novo-id'));
    const post = f.mock.calls.find(([, init]) => init?.method === 'POST');
    expect(JSON.parse(String(post?.[1]?.body)).conteudo.metadados).toMatchObject({ serie: '', tema: '' });
  });

  it('gerar com IA: copia o prompt (doc + apêndice) e importa a resposta como rascunho novo', async () => {
    const f = servidor();
    const escrever = vi.fn(async (_texto: string) => undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText: escrever } });
    render(<Painel />);
    fireEvent.click(await screen.findByText('Gerar com IA / importar JSON'));

    fireEvent.click(screen.getByRole('button', { name: 'Copiar prompt' }));
    await screen.findByText('Prompt copiado. Cole na conversa com a IA.');
    const prompt = escrever.mock.calls[0][0];
    expect(prompt).toContain('# Prompt: Geração de Conteúdo de Pregação (JSON)');
    expect(prompt).toContain('Apêndice para o Painel Editorial');

    const area = screen.getByLabelText(/Cole aqui a resposta da IA/);
    fireEvent.change(area, { target: { value: 'Aqui está o JSON, mas sem fechar: { "metadados": {' } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar como rascunho novo' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Não encontrei');

    const gerado = { metadados: { serie: 'Avulsa', tema: 'Da IA' }, secoes: [{ id: 'a', numero: '01', titulo: 'A', corpo: [] }] };
    fireEvent.change(area, { target: { value: '```json\n' + JSON.stringify(gerado) + '\n```' } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar como rascunho novo' }));
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/editorial/novo-id'));
    const post = f.mock.calls.find(([, init]) => init?.method === 'POST');
    const enviado = JSON.parse(String(post?.[1]?.body)).conteudo;
    expect(enviado.metadados).toMatchObject({ serie: 'Avulsa', tema: 'Da IA', pregador: '' });
    expect(enviado.secoes[0].titulo).toBe('A');
    expect(enviado.banner_intro).toEqual({ frase_sintese: '' });
  });

  it('corrigir pregação publicada: abre o JSON de main como rascunho com o mesmo arquivo', async () => {
    const f = servidor();
    render(<Painel />);
    fireEvent.click(await screen.findByText('Corrigir pregação publicada'));
    fireEvent.click(screen.getByRole('button', { name: 'Corrigir Vida abundante' }));
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/editorial/novo-id'));
    expect(f.mock.calls.some(([url]) => String(url).endsWith('/main/content/pregacoes/vida-abundante.json'))).toBe(true);
    const post = f.mock.calls.find(([, init]) => init?.method === 'POST');
    const corpo = JSON.parse(String(post?.[1]?.body));
    expect(corpo.arquivo).toBe('vida-abundante.json');
    expect(corpo.conteudo.metadados).toMatchObject({ tema: 'Vida abundante', serie: 'Avulsa' });
  });

  it('corrigir pregação que já tem rascunho do líder: abre o rascunho, não duplica', async () => {
    const f = servidor();
    render(<Painel />);
    fireEvent.click(await screen.findByText('Corrigir pregação publicada'));
    fireEvent.click(screen.getByRole('button', { name: 'Continuar correção de Esperança' }));
    expect(navigate).toHaveBeenCalledWith('/editorial/r3');
    expect(f.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(false);
  });
});
