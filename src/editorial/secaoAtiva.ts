import { useEffect, useState } from 'react';

/**
 * Qual parte do editor está sendo lida, a partir do topo de cada uma em relação
 * à janela (`getBoundingClientRect().top`, em ordem de página). É a última cujo
 * topo já passou da linha de leitura; antes de qualquer uma chegar lá, a
 * primeira; no fim da página (`noFim`), a última. `null` = parte fora da página.
 * Devolve o índice na lista, ou -1 se nenhuma está na página.
 */
export function indiceAtivo(topos: (number | null)[], linha: number, noFim = false): number {
  let primeiro = -1;
  let ultimo = -1;
  let passou = -1;
  topos.forEach((t, i) => {
    if (t === null) return;
    if (primeiro < 0) primeiro = i;
    ultimo = i;
    if (t <= linha) passou = i;
  });
  if (primeiro < 0) return -1;
  if (noFim) return ultimo;
  return passou >= 0 ? passou : primeiro;
}

/** A linha de leitura fica a 40% da altura da janela: um bloco levado ao centro por "ir até" já conta como ativo. */
const FRACAO_LINHA = 0.4;

/**
 * Id (de elemento do DOM) da parte do editor que está sendo lida, atualizado ao
 * rolar. Scroll passivo + requestAnimationFrame, nunca setInterval (mesma lição
 * de bateria/WebView do resto do app). Desligado (`habilitado` falso) não escuta nada.
 */
export function useSecaoAtivaEditor(ids: string[], habilitado: boolean): string | null {
  const [ativo, setAtivo] = useState<string | null>(null);
  const chave = ids.join('|');

  useEffect(() => {
    if (!habilitado) {
      setAtivo(null);
      return;
    }
    const lista = chave ? chave.split('|') : [];
    let quadro = 0;
    const medir = () => {
      quadro = 0;
      const topos = lista.map((id) => document.getElementById(id)?.getBoundingClientRect().top ?? null);
      const doc = document.documentElement;
      const noFim = window.scrollY + window.innerHeight >= doc.scrollHeight - 2 && window.scrollY > 0;
      const i = indiceAtivo(topos, window.innerHeight * FRACAO_LINHA, noFim);
      setAtivo(i >= 0 ? lista[i] : null);
    };
    const agendar = () => {
      if (!quadro) quadro = requestAnimationFrame(medir);
    };
    medir();
    window.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', agendar);
    // abrir/fechar um grupo muda a altura da página sem rolar
    document.addEventListener('toggle', agendar, true);
    return () => {
      if (quadro) cancelAnimationFrame(quadro);
      window.removeEventListener('scroll', agendar);
      window.removeEventListener('resize', agendar);
      document.removeEventListener('toggle', agendar, true);
    };
  }, [chave, habilitado]);

  return ativo;
}
