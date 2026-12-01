import { describe, expect, it } from 'vitest';
import { rotuloPosicao } from '../posicaoLeitura';

const pontos = [
  { id: 'a', numero: '1', titulo: 'Primeiro' },
  { id: 'b', numero: '2', titulo: 'Segundo' },
  { id: 'c', numero: '3', titulo: 'Terceiro' },
  { id: 'resumo-final', numero: '↓', titulo: 'Resumo final' },
];

describe('rotuloPosicao', () => {
  it('conta só as seções, sem o resumo final', () => {
    expect(rotuloPosicao(1, pontos, 'resumo-final')).toEqual({ posicao: '2 de 3', titulo: 'Segundo' });
  });
  it('no resumo final mostra "Fim"', () => {
    expect(rotuloPosicao(3, pontos, 'resumo-final')).toEqual({ posicao: 'Fim', titulo: 'Resumo final' });
  });
  it('sem ponto ativo, rótulo vazio', () => {
    expect(rotuloPosicao(9, pontos, 'resumo-final')).toEqual({ posicao: '', titulo: '' });
    expect(rotuloPosicao(0, [], 'resumo-final')).toEqual({ posicao: '', titulo: '' });
  });
});
