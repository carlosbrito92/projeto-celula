// Autenticação do Painel Editorial: login pelo Clerk (e-mail + código por
// e-mail) e permissão guardada no PRÓPRIO Clerk, no `publicMetadata` do
// usuário (só o painel do Clerk ou a API com a CLERK_SECRET_KEY escrevem nele;
// o usuário não consegue alterar, diferente do `unsafeMetadata`):
//
//   { "editor": true, "nome": "Fulano de Tal" }
//
// - `editor: true` → pode editar. Qualquer outra coisa → 403.
// - `nome` → o que vai para commit/PR/rascunho e é a chave do isolamento dos
//   rascunhos. Sem `nome`, usa o nome da conta e, por último, a parte do
//   e-mail antes do @. Quem já tinha rascunhos por código mantém o mesmo nome.
//
// A checagem é sempre no servidor: o Clerk prova QUEM é a pessoa (token de
// sessão verificado com a CLERK_SECRET_KEY) e o metadado decide SE ela edita.
// Cadastro fechado no Clerk + metadado = duas travas: conta criada sem
// `editor: true` não passa.

export interface PerfilEditor {
  editor: boolean;
  nome: string | null;
}

export interface DepsAuth {
  /** Verifica o token de sessão do Clerk; devolve o id do usuário ou null se inválido/expirado. */
  verificar(token: string): Promise<string | null>;
  /** Permissão e nome do usuário, lidos do Clerk. */
  perfilDe(usuarioId: string): Promise<PerfilEditor>;
}

export type ResultadoAuth = { ok: true; lider: string } | { ok: false; status: 401 | 403; erro: string };

const NOME_MAXIMO = 120;

/** Lê `publicMetadata` e dados da conta e devolve o perfil. Pura, para testar sem o SDK. */
export function perfilDeUsuario(u: {
  publicMetadata?: Record<string, unknown> | null;
  fullName?: string | null;
  email?: string | null;
}): PerfilEditor {
  const meta = u.publicMetadata ?? {};
  const doMeta = typeof meta.nome === 'string' ? meta.nome.trim() : '';
  const daConta = (u.fullName ?? '').trim();
  const doEmail = (u.email ?? '').split('@')[0].trim();
  const nome = (doMeta || daConta || doEmail).slice(0, NOME_MAXIMO);
  return { editor: meta.editor === true, nome: nome || null };
}

/** Header `Authorization: Bearer <token de sessão>` → líder autorizado ou erro pronto para responder. */
export async function autenticarLider(authorization: unknown, deps: DepsAuth): Promise<ResultadoAuth> {
  const m = typeof authorization === 'string' ? authorization.match(/^Bearer\s+(\S+)$/i) : null;
  if (!m) return { ok: false, status: 401, erro: 'Entre com a sua conta para continuar.' };
  let usuarioId: string | null = null;
  try {
    usuarioId = await deps.verificar(m[1]);
  } catch {
    usuarioId = null;
  }
  if (!usuarioId) return { ok: false, status: 401, erro: 'Sessão expirada. Entre de novo.' };
  let perfil: PerfilEditor;
  try {
    perfil = await deps.perfilDe(usuarioId);
  } catch {
    return { ok: false, status: 401, erro: 'Não foi possível confirmar a sua conta. Tente de novo.' };
  }
  if (!perfil.editor || !perfil.nome) return { ok: false, status: 403, erro: 'Esta conta não tem permissão para editar.' };
  return { ok: true, lider: perfil.nome };
}
