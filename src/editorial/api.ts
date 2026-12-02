import { API_BASE_URL } from '../lib/api';

// Cliente das rotas do Painel Editorial (api/editorial/*). O token de sessão do
// Clerk vai no header Authorization: Bearer e o servidor verifica em toda
// request (token + conta do Clerk, de cadastro fechado). Nada aqui é barreira de
// segurança — só transporte e tradução de erro.

/**
 * Devolve o token de sessão atual do Clerk (ou null se não há sessão). É uma
 * função, não um valor, porque o token vale ~1 minuto: cada chamada pede um novo.
 */
export type Acesso = () => Promise<string | null>;

export interface ResumoRascunho {
  id: string;
  arquivo: string | null;
  tema: string;
  versao: number;
  atualizado_em: string;
}

export class ErroEditorial extends Error {
  readonly status: number;
  /** Corpo JSON da resposta de erro (ex: `versaoAtual` no 409, `erros` no 422). */
  readonly detalhe: Record<string, unknown>;
  constructor(status: number, mensagem: string, detalhe: Record<string, unknown> = {}) {
    super(mensagem);
    this.name = 'ErroEditorial';
    this.status = status;
    this.detalhe = detalhe;
  }
}

/** Mensagem para o líder, por status. 403 = regra de rate limit do Vercel Firewall. */
export function mensagemDeErro(status: number, doServidor?: string): string {
  if (status === 401) return doServidor ?? 'Sua sessão expirou. Entre de novo.';
  // 403 com texto do servidor = conta que o servidor não conseguiu identificar; sem texto = regra de rate limit do Vercel Firewall.
  if (status === 403 && doServidor) return doServidor;
  if (status === 403 || status === 429) return 'Muitas tentativas seguidas. Espere um minuto e tente de novo.';
  if (status === 0) return 'Sem conexão com o servidor. Confira a internet.';
  if (status >= 500) return 'O painel está indisponível agora. Tente mais tarde.';
  return doServidor ?? `Erro inesperado (${status}).`;
}

async function chamar<T>(acesso: Acesso, caminho: string, init: RequestInit = {}): Promise<T> {
  let token: string | null = null;
  try {
    token = await acesso();
  } catch {
    token = null;
  }
  if (!token) throw new ErroEditorial(401, mensagemDeErro(401));
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/editorial${caminho}`, {
      ...init,
      headers: { Authorization: `Bearer ${token}`, ...(init.body ? { 'Content-Type': 'application/json' } : {}) },
    });
  } catch {
    throw new ErroEditorial(0, mensagemDeErro(0));
  }
  if (res.status === 204) return undefined as T;
  const corpo = (await res.json().catch(() => ({}))) as { erro?: string } & Record<string, unknown>;
  if (!res.ok) throw new ErroEditorial(res.status, mensagemDeErro(res.status, corpo.erro), corpo);
  return corpo as T;
}

export async function listarRascunhos(acesso: Acesso): Promise<ResumoRascunho[]> {
  const r = await chamar<{ rascunhos: ResumoRascunho[] }>(acesso, '/rascunhos');
  return r.rascunhos;
}

export function apagarRascunho(acesso: Acesso, id: string): Promise<void> {
  return chamar<void>(acesso, `/rascunhos/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export interface Rascunho extends ResumoRascunho {
  conteudo: Record<string, unknown>;
}

/** Com `arquivo`: rascunho de correção de uma pregação já publicada (o envio substitui esse arquivo). */
export function criarRascunho(acesso: Acesso, conteudo: object, arquivo?: string): Promise<ResumoRascunho> {
  return chamar<ResumoRascunho>(acesso, '/rascunhos', {
    method: 'POST',
    body: JSON.stringify(arquivo ? { conteudo, arquivo } : { conteudo }),
  });
}

export function obterRascunho(acesso: Acesso, id: string): Promise<Rascunho> {
  return chamar<Rascunho>(acesso, `/rascunhos/${encodeURIComponent(id)}`);
}

/** 409 = versão mudou em outro aparelho; o ErroEditorial traz `versaoAtual` em `detalhe`. */
export function salvarRascunho(
  acesso: Acesso,
  id: string,
  dados: { conteudo: object; versao: number; arquivo?: string },
): Promise<ResumoRascunho> {
  return chamar<ResumoRascunho>(acesso, `/rascunhos/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(dados),
  });
}

export interface ResultadoPublicacao {
  ok: true;
  prUrl: string;
  prNumero: number;
  prNovo: boolean;
  arquivo: string;
}

/** Sem `arquivo` = pregação nova; com `arquivo` = correção do mesmo arquivo (novo commit/PR). */
export function publicar(acesso: Acesso, pregacao: object, arquivo?: string): Promise<ResultadoPublicacao> {
  return chamar<ResultadoPublicacao>(acesso, '/publicar', {
    method: 'POST',
    body: JSON.stringify(arquivo ? { pregacao, arquivo } : { pregacao }),
  });
}
