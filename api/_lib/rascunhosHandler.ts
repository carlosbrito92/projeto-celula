import type { VercelRequest, VercelResponse } from '@vercel/node';
import { setCors } from './cors.js';
import { autenticarRequisicao } from './clerkAuth.js';
import { executorNeon, repositorioSql, tratarRascunhos } from './rascunhos.js';

// Casca HTTP compartilhada por api/editorial/rascunhos/index.ts e [id].ts.
// Env vars (Vercel, nunca no client): CLERK_SECRET_KEY, EDITORIAL_LIDERES e DATABASE_URL_RASCUNHOS
// (role editorial_rascunhos, migração 0004 — só rascunhos_pregacao).

export async function responderRascunhos(req: VercelRequest, res: VercelResponse, id?: unknown) {
  setCors(res, { metodos: 'GET, POST, PUT, DELETE, OPTIONS', headers: 'Content-Type, Authorization' });
  if (req.method === 'OPTIONS') return res.status(204).end();

  const auth = await autenticarRequisicao(req.headers.authorization);
  if (!auth.ok) return res.status(auth.status).json({ erro: auth.erro });

  const url = process.env.DATABASE_URL_RASCUNHOS;
  if (!url) {
    console.error('DATABASE_URL_RASCUNHOS não definida');
    return res.status(500).json({ erro: 'Rascunhos indisponíveis (configuração do servidor).' });
  }

  try {
    const r = await tratarRascunhos(
      { metodo: req.method, id, lider: auth.lider, body: req.body },
      { repo: repositorioSql(executorNeon(url)) },
    );
    if (r.corpo === undefined) return res.status(r.status).end();
    return res.status(r.status).json(r.corpo);
  } catch (e) {
    console.error('Erro em rascunhos:', e instanceof Error ? e.message : e);
    return res.status(500).json({ erro: 'Erro ao acessar rascunhos.' });
  }
}
