import { Suspense, lazy } from 'react';
import { RouterProvider, matchPath, useRouter } from './router/Router';
import { ThemeScope } from './themes/ThemeScope';
import { PADRAO_MINC, temaParaAparencia } from './themes/registry';
import { useAparencia } from './acessibilidade/usePreferencias';
import { AppShell } from './screens/AppShell';
import { Library } from './screens/pregacoes/Library';
import { Reading } from './screens/pregacoes/Reading';
import { Catalogo as UtilitarioCatalogo } from './screens/utilitarios/Catalogo';
import { UtilitarioScreen } from './screens/utilitarios/UtilitarioScreen';
import { Catalogo as QuebraGeloCatalogo } from './screens/quebraGelos/Catalogo';
import { Detalhe as QuebraGeloDetalhe } from './screens/quebraGelos/Detalhe';
import { ComoUsar } from './screens/comoUsar/ComoUsar';
import { Ajustes } from './screens/ajustes/Ajustes';
import { Privacidade } from './screens/privacidade/Privacidade';

// Lazy: playroomkit sozinho adiciona ~800kB ao bundle — ninguém que usa a V1
// deve baixar isso sem nunca visitar /v2. Code-split mantém o chunk principal
// do tamanho de sempre.
const QuemSouEuLobby = lazy(() =>
  import('./multiplayer/quemSouEu/Lobby').then((m) => ({ default: m.QuemSouEuLobby })),
);
const ArtistaImpostorLobby = lazy(() =>
  import('./multiplayer/artistaImpostor/Lobby').then((m) => ({ default: m.ArtistaImpostorLobby })),
);
const SpicyLobby = lazy(() => import('./multiplayer/spicy/Lobby').then((m) => ({ default: m.SpicyLobby })));
// Lazy: o Painel Editorial é usado por poucos líderes e vai crescer com o
// editor (§7.2) — membros que só leem nunca baixam esse código.
const PainelEditorial = lazy(() => import('./screens/editorial/Painel').then((m) => ({ default: m.Painel })));
const EditorPregacao = lazy(() => import('./screens/editorial/Editor').then((m) => ({ default: m.Editor })));
// Login (Clerk) só no painel: o provider e o SDK ficam no chunk editorial.
const RaizEditorial = lazy(() => import('./screens/editorial/RaizEditorial').then((m) => ({ default: m.RaizEditorial })));

function Screens() {
  const { path } = useRouter();

  const pregacaoParams = matchPath('/pregacoes/:id', path);
  if (pregacaoParams) return <Reading id={pregacaoParams.id} />;

  const jogoParams = matchPath('/quebra-gelos/:id', path);
  if (jogoParams) return <QuebraGeloDetalhe id={jogoParams.id} />;
  if (path === '/quebra-gelos') return <QuebraGeloCatalogo />;

  const utilitarioParams = matchPath('/utilitarios/:id', path);
  if (utilitarioParams) return <UtilitarioScreen id={utilitarioParams.id} />;
  if (path === '/utilitarios') return <UtilitarioCatalogo />;

  if (path === '/como-usar') return <ComoUsar />;
  if (path === '/ajustes') return <Ajustes />;
  if (path === '/privacidade') return <Privacidade />;

  const editorialParams = matchPath('/editorial/:id', path);
  if (editorialParams) {
    return (
      <Suspense fallback={<div style={{ padding: 24 }}>Carregando…</div>}>
        <RaizEditorial>
          <EditorPregacao key={editorialParams.id} id={editorialParams.id} />
        </RaizEditorial>
      </Suspense>
    );
  }
  if (path === '/editorial') {
    return (
      <Suspense fallback={<div style={{ padding: 24 }}>Carregando…</div>}>
        <RaizEditorial>
          <PainelEditorial />
        </RaizEditorial>
      </Suspense>
    );
  }

  return <Library />;
}

// V2 fica fora do AppShell/ThemeScope da V1 (sem tab bar, sem tema definido
// ainda) — protótipo isolado, alcançável só por URL direta enquanto não
// entra no roteamento real do produto.
function Root() {
  const { path } = useRouter();
  const aparencia = useAparencia();
  if (path === '/v2/quem-sou-eu') {
    return (
      <Suspense fallback={<div style={{ padding: 24 }}>Carregando…</div>}>
        <QuemSouEuLobby />
      </Suspense>
    );
  }
  if (path === '/v2/artista-impostor') {
    return (
      <Suspense fallback={<div style={{ padding: 24 }}>Carregando…</div>}>
        <ArtistaImpostorLobby />
      </Suspense>
    );
  }
  if (path === '/v2/spicy') {
    return (
      <Suspense fallback={<div style={{ padding: 24 }}>Carregando…</div>}>
        <SpicyLobby />
      </Suspense>
    );
  }

  return (
    <ThemeScope tema={temaParaAparencia(PADRAO_MINC, aparencia)}>
      <AppShell>
        <Screens />
      </AppShell>
    </ThemeScope>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <Root />
    </RouterProvider>
  );
}
