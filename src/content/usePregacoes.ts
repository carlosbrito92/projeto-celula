import { useEffect, useState } from 'react';
import { apiGet, apiGetItem } from '../lib/api';
import { ROTA_PREGACOES, ROTA_PREGACOES_RESUMO } from '../lib/rotasApi';
import type { PregacaoResumo, PregacaoRow } from './types';

/** data (ISO) desc, nulls por último; depois created_at desc — nunca quebra por falta de data. */
export function ordenarPregacoes<T extends Pick<PregacaoResumo, 'data' | 'created_at'>>(pregacoes: T[]): T[] {
  return [...pregacoes].sort((a, b) => {
    if (a.data && b.data) return b.data.localeCompare(a.data);
    if (a.data && !b.data) return -1;
    if (!a.data && b.data) return 1;
    return b.created_at.localeCompare(a.created_at);
  });
}

export function usePregacoes() {
  const [pregacoes, setPregacoes] = useState<PregacaoResumo[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let cancelado = false;
    apiGet<PregacaoResumo[]>(ROTA_PREGACOES_RESUMO)
      .then((data) => {
        if (cancelado) return;
        setPregacoes(ordenarPregacoes(data));
      })
      .catch((e: Error) => {
        if (!cancelado) setErro(e.message);
      });
    return () => {
      cancelado = true;
    };
  }, []);

  return { pregacoes, erro };
}

export function usePregacao(id: string) {
  const [pregacao, setPregacao] = useState<PregacaoRow | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let cancelado = false;
    setCarregando(true);
    apiGetItem<PregacaoRow>(`${ROTA_PREGACOES}/${id}`, ROTA_PREGACOES, id)
      .then((data) => {
        if (cancelado) return;
        setPregacao(data);
      })
      .catch((e: Error) => {
        if (!cancelado) setErro(e.message);
      })
      .finally(() => {
        if (!cancelado) setCarregando(false);
      });
    return () => {
      cancelado = true;
    };
  }, [id]);

  return { pregacao, erro, carregando };
}
