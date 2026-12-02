// Autenticação do Painel Editorial: login pelo Clerk (e-mail + código por
// e-mail) e o servidor confere o token em toda request. Quem tem conta no app
// "projeto-celula" do Clerk é editor: o cadastro é FECHADO no Clerk
// (`sign_up_mode: restricted`), então só existe conta de quem o Carlos convidou
// ou criou lá (Dashboard → Users → Invite/Create user, inclusive pelo celular).
// Revogar = apagar o usuário no Clerk (vale em até 1 min, cache do perfil).
//
// Opcional, no `publicMetadata` da conta: { "nome": "Fulano de Tal" }. O nome é
// o que vai para commit/PR/rascunho e é a chave do isolamento dos rascunhos.
// Sem ele, usa o nome da conta e, por último, a parte do e-mail antes do @.
// Quem já tinha rascunhos por código mantém os rascunhos se o nome for o mesmo.
//
// ATENÇÃO: como não há mais metadado de permissão, a ÚNICA trava de quem entra
// é o cadastro fechado. Nunca abrir o cadastro (`public`), ligar login social
// com criação de conta nem usar este app do Clerk para outra coisa.

export interface PerfilEditor {
  nome: string | null;
}

export interface DepsAuth {
  /** Verifica o token de sessão do Clerk; devolve o id do usuário ou null se inválido/expirado. */
  verificar(token: string): Promise<string | null>;
  /** Nome do usuário, lido do Clerk. */
  perfilDe(usuarioId: string): Promise<PerfilEditor>;
}

export type ResultadoAuth = { ok: true; lider: string } | { ok: false; status: 401 | 403; erro: string };

const NOME_MAXIMO = 120;

/** Nome do editor: metadado `nome` > nome da conta > parte do e-mail antes do @. Pura, para testar sem o SDK. */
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
  return { nome: nome || null };
}

/** Header `Authorization: Bearer <token de sessão>` → editor ou erro pronto para responder. */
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
  // Sem nome nenhum (conta sem nome e sem e-mail) não há chave para os rascunhos: recusa em vez de gravar com chave vazia.
  if (!perfil.nome) return { ok: false, status: 403, erro: 'Não foi possível identificar esta conta. Peça ajuda ao Carlos.' };
  return { ok: true, lider: perfil.nome };
}
