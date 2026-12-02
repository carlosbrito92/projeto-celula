// Autenticação do Painel Editorial: login pelo Clerk (e-mail + código enviado
// por e-mail) e, por cima, uma lista de líderes autorizados na env var
// EDITORIAL_LIDERES da Vercel (nunca no bundle do client). Formato:
//
//   EDITORIAL_LIDERES="Fulano de Tal:fulano@exemplo.com;Ciclano:ciclano@exemplo.com"
//
// Separador entre líderes `;` ou quebra de linha, entre nome e e-mail o ÚLTIMO
// `:` (nome pode ter `:`, e-mail não). Aspas em volta do valor ou de uma
// entrada são ignoradas (erro comum ao colar no painel da Vercel). O nome é o
// que vai para commit/PR/rascunho (e a chave do isolamento dos rascunhos), então
// manter o nome estável preserva os rascunhos de quem já usava os códigos.
// Revogar um líder = remover a entrada e redeployar. A Vercel só aplica a
// variável alterada em deploys novos.
//
// A checagem é sempre no servidor: o Clerk prova QUEM é a pessoa (token de
// sessão verificado com a CLERK_SECRET_KEY); esta lista decide SE ela pode
// editar. Mesmo que alguém consiga criar conta no Clerk, sem estar aqui não
// passa.

export interface Lider {
  nome: string;
  email: string;
}

const semAspas = (s: string) => s.trim().replace(/^(["'])(.*)\1$/s, '$2').trim();

const normalizarEmail = (s: string) => s.trim().toLowerCase();

export function parseLideres(env: string | undefined): Lider[] {
  if (!env) return [];
  const lideres: Lider[] = [];
  for (const entrada of semAspas(env).split(/[;\r\n]/)) {
    const limpa = semAspas(entrada);
    if (!limpa) continue;
    const sep = limpa.lastIndexOf(':');
    const nome = sep > 0 ? limpa.slice(0, sep).trim() : '';
    const email = sep > 0 ? normalizarEmail(limpa.slice(sep + 1)) : '';
    if (!nome || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      // Loga só o nome (ou a posição) da entrada ruim, nunca o e-mail.
      console.error(`EDITORIAL_LIDERES: entrada ignorada (${nome || 'sem nome'}) — falta nome ou e-mail válido`);
      continue;
    }
    lideres.push({ nome, email });
  }
  return lideres;
}

/** Nome do líder dono do e-mail, ou null. */
export function liderPorEmail(email: string | null | undefined, lideres: Lider[]): string | null {
  if (!email) return null;
  const alvo = normalizarEmail(email);
  return lideres.find((l) => l.email === alvo)?.nome ?? null;
}

export interface DepsAuth {
  /** Verifica o token de sessão do Clerk; devolve o id do usuário ou null se inválido/expirado. */
  verificar(token: string): Promise<string | null>;
  /** E-mail principal VERIFICADO do usuário, ou null. */
  emailDe(usuarioId: string): Promise<string | null>;
  lideres: Lider[];
}

export type ResultadoAuth = { ok: true; lider: string } | { ok: false; status: 401 | 403; erro: string };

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
  let email: string | null = null;
  try {
    email = await deps.emailDe(usuarioId);
  } catch {
    return { ok: false, status: 401, erro: 'Não foi possível confirmar a sua conta. Tente de novo.' };
  }
  const lider = liderPorEmail(email, deps.lideres);
  if (!lider) return { ok: false, status: 403, erro: 'Este e-mail não tem permissão para editar.' };
  return { ok: true, lider };
}
