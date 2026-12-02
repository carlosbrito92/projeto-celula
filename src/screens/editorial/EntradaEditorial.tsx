import { SignIn } from '@clerk/clerk-react';
import styles from './Painel.module.css';

// Login só para quem edita conteúdo. Entrada por e-mail + código enviado por
// e-mail (sem senha). O cadastro é fechado no Clerk e a lista de e-mails
// autorizados vive no servidor (EDITORIAL_LIDERES): conta sem estar na lista
// não passa.
export function EntradaEditorial({ mensagem }: { mensagem?: string | null }) {
  return (
    <div className={styles.entrada}>
      {mensagem && (
        <div className={styles.erro} role="alert">
          {mensagem}
        </div>
      )}
      <SignIn routing="virtual" />
      <p className={styles.ajuda}>Só e-mails cadastrados pelo Carlos entram. Para ler as pregações não precisa de login.</p>
    </div>
  );
}
