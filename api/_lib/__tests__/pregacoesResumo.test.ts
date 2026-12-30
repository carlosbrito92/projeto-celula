import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const consultas: string[] = [];
vi.mock('../db.js', () => ({
  UUID_REGEX: /./,
  sql: vi.fn(async (partes: TemplateStringsArray) => {
    consultas.push(partes.join('?').replace(/\s+/g, ' ').trim());
    return [{ id: 'x' }];
  }),
}));

import handler from '../../pregacoes/index.js';

function resposta() {
  const r = { cabecalhos: {} as Record<string, string>, status: 0, corpo: undefined as unknown };
  const res = {
    setHeader: (k: string, v: string) => void (r.cabecalhos[k] = v),
    status(c: number) {
      r.status = c;
      return res;
    },
    json(b: unknown) {
      r.corpo = b;
      return res;
    },
    end() {
      return res;
    },
  };
  return { r, res: res as unknown as VercelResponse };
}
const pedir = async (query: Record<string, string>) => {
  const { r, res } = resposta();
  await handler({ method: 'GET', query } as unknown as VercelRequest, res);
  return r;
};

describe('GET /api/pregacoes', () => {
  beforeEach(() => void (consultas.length = 0));

  it('sem parâmetro devolve a lista completa (contrato antigo intacto)', async () => {
    const r = await pedir({});
    expect(r.status).toBe(200);
    expect(consultas).toEqual(['select * from pregacoes']);
  });

  it('?resumo=1 recorta o conteúdo no banco: só metadados e frase-síntese', async () => {
    const r = await pedir({ resumo: '1' });
    expect(r.status).toBe(200);
    expect(consultas).toHaveLength(1);
    expect(consultas[0]).toMatch(/jsonb_build_object/);
    expect(consultas[0]).toMatch(/conteudo->'metadados'/);
    expect(consultas[0]).toMatch(/frase_sintese/);
    expect(consultas[0]).not.toMatch(/select \*/);
    // não pode vazar o corpo das pregações
    expect(consultas[0]).not.toMatch(/secoes|mapa_pontos|resumo_curto|resumo_lider/);
  });

  it('as duas respostas levam o cabeçalho de cache de conteúdo', async () => {
    for (const q of [{}, { resumo: '1' }] as Array<Record<string, string>>) {
      const r = await pedir(q);
      expect(r.cabecalhos['Cache-Control']).toMatch(/s-maxage=\d+/);
    }
  });

  it('valor desconhecido de resumo é recusado e nada é consultado', async () => {
    const r = await pedir({ resumo: 'sim' });
    expect(r.status).toBe(400);
    expect(consultas).toEqual([]);
  });
});
