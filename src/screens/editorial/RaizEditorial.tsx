import type { ReactNode } from 'react';
import { ClerkProvider } from '@clerk/clerk-react';
import { ptBR } from '@clerk/localizations';
import { CLERK_PUBLISHABLE_KEY } from '../../editorial/clerkConfig';
import { useRouter } from '../../router/Router';

// Só as telas do painel editorial ficam dentro do ClerkProvider (e só elas
// baixam o SDK, por serem lazy em App.tsx). O resto do app não tem login.
export function RaizEditorial({ children }: { children: ReactNode }) {
  const { navigate } = useRouter();
  return (
    <ClerkProvider
      publishableKey={CLERK_PUBLISHABLE_KEY}
      localization={ptBR}
      afterSignOutUrl="/editorial"
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to)}
      appearance={{
        variables: {
          colorPrimary: '#e8720c',
          colorBackground: '#111009',
          colorText: '#e8e0d4',
          colorTextSecondary: '#a89a86',
          colorInputBackground: '#0a0805',
          colorInputText: '#e8e0d4',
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
