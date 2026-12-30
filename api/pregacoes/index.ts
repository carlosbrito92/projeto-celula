import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../_lib/db.js';
import { setCors } from '../_lib/cors.js';
import { setCacheConteudo } from '../_lib/cache.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ erro: 'Método não suportado' });

  // ?resumo=1: lista enxuta para o primeiro desenho da Biblioteca. Os cartões só usam
  // metadados e a frase-síntese; o `conteudo` completo (~840 KB, 28 pregações) fica
  // para a lista completa, que o app baixa em segundo plano (offline). O corte é feito
  // no Postgres, não no handler: o corpo das pregações nem sai do banco.
  const resumo = req.query.resumo;
  if (resumo !== undefined && resumo !== '1') {
    return res.status(400).json({ erro: 'resumo inválido' });
  }

  try {
    const rows =
      resumo === '1'
        ? await sql`
            select id, serie, capitulo, tema, data, pregador, texto_base, modo_origem,
                   arquivo_origem, created_at, updated_at,
                   jsonb_build_object(
                     'metadados', conteudo->'metadados',
                     'banner_intro', jsonb_build_object('frase_sintese', conteudo->'banner_intro'->'frase_sintese')
                   ) as conteudo
            from pregacoes`
        : await sql`select * from pregacoes`;
    setCacheConteudo(res);
    res.status(200).json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: 'Erro ao consultar pregações' });
  }
}
