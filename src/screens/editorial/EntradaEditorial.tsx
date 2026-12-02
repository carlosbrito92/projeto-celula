import { SignIn } from '@clerk/react';
import styles from './Painel.module.css';

// Login só para quem edita conteúdo. Entrada por e-mail + código enviado por
// e-mail (sem senha). O cadastro é fechado no Clerk: só entra quem foi convidado
// ou criado lá pelo Carlos, e o servidor confere o token em toda ação.
export function EntradaEditorial({ mensagem }: { mensagem?: string | null }) {
  return (
    <div className={styles.entrada}>
      {mensagem && (
        <div className={styles.erro} role="alert">
          {mensagem}
        </div>
      )}
      <SignIn routing="hash" forceRedirectUrl="/editorial" fallbackRedirectUrl="/editorial" />
      <p className={styles.ajuda}>Só entra quem o Carlos convidou. Para ler as pregações não precisa de login.</p>
    </div>
  );
}
