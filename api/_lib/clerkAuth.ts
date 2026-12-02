import { createClerkClient, verifyToken } from '@clerk/backend';
import { autenticarLider, perfilDeUsuario, type DepsAuth, type PerfilEditor, type ResultadoAuth } from './editorialAuth.js';

// Liga o autenticarLider ao Clerk de verdade. Env var (Vercel, nunca no
// client): CLERK_SECRET_KEY. Separado de editorialAuth.ts para os testes não
// precisarem do SDK.

/** O perfil fica em memória por poucos minutos: evita uma ida ao Clerk a cada autosave. */
const TTL_PERFIL_MS = 60 * 1000;
const cachePerfil = new Map<string, { perfil: PerfilEditor; ate: number }>();

export function depsClerk(): DepsAuth | null {
  const secretKey = process.env.CLERK_SECRET_KEY;
  if (!secretKey) {
    console.error('CLERK_SECRET_KEY não definida');
    return null;
  }
  const clerk = createClerkClient({ secretKey });
  return {
    async verificar(token) {
      const payload = await verifyToken(token, { secretKey });
      return typeof payload.sub === 'string' ? payload.sub : null;
    },
    async perfilDe(usuarioId) {
      const hit = cachePerfil.get(usuarioId);
      if (hit && hit.ate > Date.now()) return hit.perfil;
      const u = await clerk.users.getUser(usuarioId);
      const principal = u.emailAddresses.find((e) => e.id === u.primaryEmailAddressId);
      const perfil = perfilDeUsuario({
        publicMetadata: u.publicMetadata as Record<string, unknown>,
        fullName: [u.firstName, u.lastName].filter(Boolean).join(' '),
        email: principal?.emailAddress ?? null,
      });
      cachePerfil.set(usuarioId, { perfil, ate: Date.now() + TTL_PERFIL_MS });
      return perfil;
    },
  };
}

/** Atalho para as rotas: devolve o líder ou o erro pronto para responder. */
export async function autenticarRequisicao(authorization: unknown): Promise<ResultadoAuth> {
  const deps = depsClerk();
  if (!deps) return { ok: false, status: 401, erro: 'Login indisponível (configuração do servidor).' };
  return autenticarLider(authorization, deps);
}
