import { describe, expect, it } from 'vitest';
import { capituloCurto, daSerie, dataCurta, montarInicio, pregadorCurto, seriesDoFiltro, tituloDoDia } from '../inicio';
import { ordenarPregacoes } from '../usePregacoes';
import type { PregacaoRow } from '../types';

const p = (id: string, serie: string | null, data: string | null, extra: Partial<PregacaoRow> = {}) =>
  ({ id, serie, data, tema: id, capitulo: null, pregador: null, created_at: '2026-01-01', conteudo: { metadados: {} }, ...extra }) as unknown as PregacaoRow;

// Como chega da API: timestamp na coluna date, ordenado por data desc.
const lista = ordenarPregacoes([
  p('maranata-1', 'Maranata', '2026-11-08T00:00:00.000Z'),
  p('salvo-2', 'Uma Vez Salvo', '2026-08-30T00:00:00.000Z'),
  p('salvo-1', 'Uma Vez Salvo', '2026-08-23T00:00:00.000Z'),
  p('escola', 'Escola da Fé', '2026-10-25T00:00:00.000Z'),
  p('toxica-1', 'Religião Tóxica', '2026-07-19T00:00:00.000Z'),
  p('toxica-2', 'Religião Tóxica', '2026-07-26T00:00:00.000Z'),
  p('avulsa-sem-data', 'Avulsa', null),
  p('avulsa', 'Avulsa', '2026-04-21T00:00:00.000Z'),
]);

describe('montarInicio', () => {
  const inicio = montarInicio(lista);

  it('destaque é a mais recente, e o dia dela é a data do bloco', () => {
    expect(inicio.destaques.map((x) => x.id)).toEqual(['maranata-1']);
    expect(inicio.dia).toBe('2026-11-08');
  });

  it('faixas: séries com 2+ mensagens (capítulos em ordem) e avulsas, na ordem da mensagem mais nova de cada uma', () => {
    expect(inicio.faixas.map((f) => f.nome)).toEqual(['Mensagens avulsas', 'Uma Vez Salvo', 'Religião Tóxica']);
    const salvo = inicio.faixas.find((f) => f.nome === 'Uma Vez Salvo');
    expect(salvo?.itens.map((x) => x.id)).toEqual(['salvo-1', 'salvo-2']);
    expect(salvo?.avulsas).toBeFalsy();
  });

  it('avulsas reúne avulsas e séries de uma mensagem só, da mais nova para a mais antiga, sem repetir o destaque', () => {
    const avulsas = inicio.faixas.find((f) => f.avulsas);
    expect(avulsas?.itens.map((x) => x.id)).toEqual(['escola', 'avulsa', 'avulsa-sem-data']);
  });

  it('sem avulsas sobrando, a faixa de avulsas não existe', () => {
    const so = montarInicio(ordenarPregacoes([p('m1', 'Maranata', '2026-11-08'), p('m2', 'Maranata', '2026-11-15')]));
    expect(so.faixas.map((f) => f.nome)).toEqual(['Maranata']);
  });
});

describe('montarInicio com várias mensagens no mesmo dia', () => {
  const dia = ordenarPregacoes([
    p('noite', 'Avulsa', '2026-12-06T00:00:00.000Z'),
    p('manha', 'Avulsa', '2026-12-06T00:00:00.000Z'),
    p('maranata-1', 'Maranata', '2026-11-08T00:00:00.000Z'),
    p('avulsa-antiga', 'Avulsa', '2026-04-21T00:00:00.000Z'),
  ]);

  it('todas as mensagens do dia mais recente viram destaque, e só elas', () => {
    const inicio = montarInicio(dia);
    expect(inicio.destaques.map((x) => x.id)).toEqual(['noite', 'manha']);
    expect(inicio.dia).toBe('2026-12-06');
    expect(inicio.faixas.flatMap((f) => f.itens.map((x) => x.id))).toEqual(['maranata-1', 'avulsa-antiga']);
  });

  it('mesma data com horários diferentes no timestamp conta como o mesmo dia', () => {
    const inicio = montarInicio(
      ordenarPregacoes([p('a', 'Avulsa', '2026-12-06T03:00:00.000Z'), p('b', 'Avulsa', '2026-12-06')]),
    );
    expect(inicio.destaques).toHaveLength(2);
  });

  it('no máximo 3 destaques: o que passar disso cai nas faixas', () => {
    const cinco = ordenarPregacoes(['a', 'b', 'c', 'd'].map((id) => p(id, 'Avulsa', '2026-12-06')));
    const inicio = montarInicio(cinco);
    expect(inicio.destaques).toHaveLength(3);
    expect(inicio.faixas.flatMap((f) => f.itens.map((x) => x.id))).toEqual(['d']);
  });

  it('sem data na mais recente, só ela é destaque e não há dia', () => {
    const inicio = montarInicio([p('sem-data', 'Avulsa', null), p('outra-sem-data', 'Avulsa', null)]);
    expect(inicio.destaques.map((x) => x.id)).toEqual(['sem-data']);
    expect(inicio.dia).toBeNull();
  });

  it('lista vazia não quebra', () => {
    expect(montarInicio([])).toEqual({ destaques: [], dia: null, faixas: [] });
  });
});

describe('tituloDoDia', () => {
  it('dia da semana e data por extenso; ano só quando não é o corrente', () => {
    const hoje = new Date('2026-12-07T12:00:00Z');
    expect(tituloDoDia('2026-12-06', hoje)).toBe('Domingo, 6 de dezembro');
    expect(tituloDoDia('2026-11-08T00:00:00.000Z', hoje)).toBe('Domingo, 8 de novembro');
    expect(tituloDoDia('2025-09-28', hoje)).toBe('Domingo, 28 de setembro de 2025');
  });
});

describe('filtro por série', () => {
  it('chips: séries por recência, Avulsa por último', () => {
    expect(seriesDoFiltro(lista)).toEqual(['Maranata', 'Escola da Fé', 'Uma Vez Salvo', 'Religião Tóxica', 'Avulsa']);
  });

  it('daSerie: em ordem de leitura; Avulsa inclui sem série', () => {
    expect(daSerie(lista, 'Religião Tóxica').map((x) => x.id)).toEqual(['toxica-1', 'toxica-2']);
    expect(daSerie([...lista, p('sem-serie', null, null)], 'Avulsa').map((x) => x.id)).toEqual(['avulsa', 'avulsa-sem-data', 'sem-serie']);
  });
});

describe('formatos curtos', () => {
  it('dataCurta aceita data e timestamp; sem data, usa a reserva', () => {
    expect(dataCurta('2026-11-08')).toBe('8 nov 2026');
    expect(dataCurta('2026-09-06T00:00:00.000Z')).toBe('6 set 2026');
    expect(dataCurta(null, '27-28 de maio de 2026')).toBe('27-28 de maio de 2026');
    expect(dataCurta(null, '')).toBeNull();
  });

  it('pregadorCurto', () => {
    expect(pregadorCurto('Pastor Pedro Estrella')).toBe('Pr. Pedro Estrella');
    expect(pregadorCurto('Pastora Anaily')).toBe('Pra. Anaily');
    expect(pregadorCurto('')).toBeNull();
  });

  it('capituloCurto; capítulo igual ao tema não aparece', () => {
    expect(capituloCurto({ capitulo: 'Capítulo 5 — Encerramento', tema: 'x' })).toBe('Cap. 5 · Encerramento');
    expect(capituloCurto({ capitulo: 'Capítulo 4 · Penúltimo Episódio', tema: 'x' })).toBe('Cap. 4 · Penúltimo Episódio');
    expect(capituloCurto({ capitulo: 'A Boca', tema: 'A Boca' })).toBeNull();
    expect(capituloCurto({ capitulo: null, tema: 'x' })).toBeNull();
  });
});
