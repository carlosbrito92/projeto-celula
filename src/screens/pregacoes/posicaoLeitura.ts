export interface PontoNavegavel {
  id: string;
  numero: string;
  titulo: string;
}

export interface PosicaoLeitura {
  /** Ex: "2 de 7". Vazio quando não há ponto ativo; "Fim" no resumo final. */
  posicao: string;
  titulo: string;
}

/**
 * Rótulo do seletor de tópicos da barra de leitura: onde o leitor está.
 * `pontos` é a lista navegável na ordem da página (seções e, no fim, o resumo
 * final, identificado por `idResumoFinal` e fora da contagem "n de total").
 */
export function rotuloPosicao(
  ativoIndex: number,
  pontos: PontoNavegavel[],
  idResumoFinal: string,
): PosicaoLeitura {
  const ativo = pontos[ativoIndex];
  if (!ativo) return { posicao: '', titulo: '' };
  if (ativo.id === idResumoFinal) return { posicao: 'Fim', titulo: ativo.titulo };
  const total = pontos.filter((p) => p.id !== idResumoFinal).length;
  return { posicao: `${ativoIndex + 1} de ${total}`, titulo: ativo.titulo };
}
