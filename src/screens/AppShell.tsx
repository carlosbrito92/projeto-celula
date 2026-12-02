import type { ReactNode } from 'react';
import { Link, useRouter } from '../router/Router';
import { Icon } from '../icons/Icon';
import styles from './AppShell.module.css';

const TABS = [
  { to: '/', label: 'Pregações', icone: 'book-open' },
  { to: '/quebra-gelos', label: 'Quebra-gelos', icone: 'messages-square' },
  { to: '/utilitarios', label: 'Utilitários', icone: 'dices' },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { path } = useRouter();
  // Editar uma pregação é uma tarefa de foco: sem a barra de abas (56px a menos
  // no celular e nada brigando com a barra de ações do editor).
  const emEdicao = /^\/editorial\/[^/]+/.test(path);

  return (
    <div className={`${styles.shell} ${emEdicao ? styles.semAbas : ''}`}>
      {children}
      {!emEdicao && (
        <nav className={styles.tabBar} aria-label="Seções do app">
          {TABS.map((tab) => {
            const active = tab.to === '/' ? path === '/' : path.startsWith(tab.to);
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={`${styles.tab} ${active ? styles.tabActive : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon name={tab.icone} className={styles.icon} />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
