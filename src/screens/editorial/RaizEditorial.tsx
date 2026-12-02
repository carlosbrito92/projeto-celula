import type { ReactNode } from 'react';
import { ClerkProvider } from '@clerk/react';
import { ptBR } from '@clerk/localizations';
import { CLERK_PUBLISHABLE_KEY } from '../../editorial/clerkConfig';
import { useRouter } from '../../router/Router';

// Só as telas do painel editorial ficam dentro do ClerkProvider (e só elas
// baixam o SDK, por serem lazy em App.tsx). O resto do app não tem login.
// signInUrl e os redirecionamentos apontam para /editorial: sem eles o Clerk
// pode mandar a pessoa para o Account Portal (accounts.dev), que não sabe
// voltar para o app ("Clerk cannot redirect to your application").
export function RaizEditorial({ children }: { children: ReactNode }) {
  const { navigate } = useRouter();
  return (
    <ClerkProvider
      publishableKey={CLERK_PUBLISHABLE_KEY}
      localization={ptBR}
      afterSignOutUrl="/editorial"
      signInUrl="/editorial"
      signInFallbackRedirectUrl="/editorial"
      signInForceRedirectUrl="/editorial"
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to)}
      appearance={{
        variables: {
          colorPrimary: '#e8720c',
          colorBackground: '#111009',
          colorForeground: '#e8e0d4',
          colorMutedForeground: '#a89a86',
          colorInput: '#0a0805',
          colorInputForeground: '#e8e0d4',
          colorNeutral: '#e8e0d4',
          borderRadius: '0px',
          fontFamily: "'Inter', system-ui, sans-serif",
        },
      }}
    >
      {children}
    </ClerkProvider>
  );
}
