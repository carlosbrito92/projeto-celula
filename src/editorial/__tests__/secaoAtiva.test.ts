import { describe, expect, it } from 'vitest';
import { indiceAtivo } from '../secaoAtiva';

describe('indiceAtivo (qual parte do editor está sendo lida)', () => {
  const LINHA = 300;

  it('é a última parte cujo topo já passou da linha de leitura', () => {
    expect(indiceAtivo([-900, -200, 250, 700, 1500], LINHA)).toBe(2);
    expect(indiceAtivo([-900, -200, 310, 700], LINHA)).toBe(1);
  });

  it('no topo da página, antes de qualquer parte chegar na linha, vale a primeira', () => {
    expect(indiceAtivo([120, 500, 900], 100)).toBe(0);
    expect(indiceAtivo([800, 1200], LINHA)).toBe(0);
  });

  it('no fim da página vale a última, mesmo que o topo dela nunca chegue à linha', () => {
    expect(indiceAtivo([-1500, -900, 600], LINHA, true)).toBe(2);
  });

  it('ignora partes que não estão na página (null) e devolve -1 se não há nenhuma', () => {
    expect(indiceAtivo([null, -50, null, 900], LINHA)).toBe(1);
    expect(indiceAtivo([null, null], LINHA)).toBe(-1);
    expect(indiceAtivo([], LINHA)).toBe(-1);
  });
});
