// URL absoluta hardcoded — mesma convenção do antigo anon key do Supabase
// (config pública, sem valor de sigilo, não precisa de env var). Necessário:
// o Capacitor WebView nunca é servido a partir do domínio Vercel, então um
// path relativo quebraria especificamente no build empacotado.
export const API_BASE_URL = 'https://projeto-celula.vercel.app/api';

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`);
  if (!res.ok) {
    throw new Error(`API ${path} respondeu ${res.status}`);
  }
  return res.json() as Promise<T>;
}

/**
 * Item por id com plano B para o modo offline: se a rota do item falhar (sem
 * rede, erro do servidor) ou o item não estiver guardado, procura o mesmo id na
 * lista, que o service worker já guarda quando a pessoa abre a Biblioteca ou o
 * catálogo. Sem isso, a lista abria offline mas cada item nunca aberto dava
 * "não encontrado". Se também não estiver na lista, mantém o erro original.
 */
export async function apiGetItem<T extends { id: string }>(pathItem: string, pathLista: string, id: string): Promise<T> {
  try {
    return await apiGet<T>(pathItem);
  } catch (erroOriginal) {
    try {
      const lista = await apiGet<T[]>(pathLista);
      const achado = lista.find((x) => x.id === id);
      if (achado) return achado;
    } catch {
      // lista indisponível: vale o erro do item
    }
    throw erroOriginal;
  }
}
