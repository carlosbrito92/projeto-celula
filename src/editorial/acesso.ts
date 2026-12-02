import { useCallback, useRef } from 'react';
import { useAuth } from '@clerk/clerk-react';
import type { Acesso } from './api';

// Ponte entre o Clerk e o resto do painel: o painel só conhece `acesso()`
// (token novo a cada chamada), `entrou` e `sair`. Fica em um arquivo só para os
// testes trocarem esta camada inteira (vi.mock) sem carregar o SDK.

export interface AcessoEditorial {
  /** O Clerk terminou de carregar (antes disso não dá para saber se há sessão). */
  carregado: boolean;
  entrou: boolean;
  /** Estável entre renders: seguro em dependências de efeitos. */
  acesso: Acesso;
  sair: () => Promise<void>;
}

export function useAcessoEditorial(): AcessoEditorial {
  const { isLoaded, isSignedIn, getToken, signOut } = useAuth();
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;
  const signOutRef = useRef(signOut);
  signOutRef.current = signOut;
  const acesso = useCallback<Acesso>(() => getTokenRef.current(), []);
  const sair = useCallback(() => signOutRef.current(), []);
  return { carregado: isLoaded, entrou: !!isSignedIn, acesso, sair };
}
