import { createClerkClient, verifyToken } from '@clerk/backend';
import { autenticarLider, parseLideres, type DepsAuth, type ResultadoAuth } from './editorialAuth.js';

// Liga o autenticarLider ao Clerk de verdade. Env vars (Vercel, nunca no
// client): CLERK_SECRET_KEY e EDITORIAL_LIDERES. Separado de editorialAuth.ts
// para os testes não precisarem do SDK.

/** E-mail por usuário fica em memória por poucos minutos: evita uma ida ao Clerk a cada autosave. */
const TTL_EMAIL_MS = 5 * 60 * 1000;
const cacheEmail = new Map<string, { email: string | null; ate: number }>();

export function depsClerk(): DepsAuth | null {
  const secretKey = process.env.CLERK_SECRET_KEY;
  if (!secretKey) {
    console.error('CLERK_SECRET_KEY não definida');
    return null;
  }
  const clerk = createClerkClient({ secretKey });
  return {
    lideres: parseLideres(process.env.EDITORIAL_LIDERES),
    async verificar(token) {
      const payload = await verifyToken(token, { secretKey });
      return typeof payload.sub === 'string' ? payload.sub : null;
    },
    async emailDe(usuarioId) {
      const hit = cacheEmail.get(usuarioId);
      if (hit && hit.ate > Date.now()) return hit.email;
      const u = await clerk.users.getUser(usuarioId);
      const principal = u.emailAddresses.find((e) => e.id === u.primaryEmailAddressId);
      // Só vale e-mail verificado: o Clerk já exige código por e-mail, mas não confiamos num e-mail não confirmado.
      const email = principal && principal.verification?.status === 'verified' ? principal.emailAddress : null;
      cacheEmail.set(usuarioId, { email, ate: Date.now() + TTL_EMAIL_MS });
      return email;
    },
  };
}

/** Atalho para as rotas: devolve o líder ou o erro pronto para responder. */
export async function autenticarRequisicao(authorization: unknown): Promise<ResultadoAuth> {
  const deps = depsClerk();
  if (!deps) return { ok: false, status: 401, erro: 'Login indisponível (configuração do servidor).' };
  return autenticarLider(authorization, deps);
}
