import { SignIn } from '@clerk/react';
import styles from './Painel.module.css';

// Login só para quem edita conteúdo. Entrada por e-mail + código enviado por
// e-mail (sem senha). O cadastro é fechado no Clerk e a permissão de editar
// (`editor: true` no publicMetadata da conta) é conferida no servidor: conta
// sem ela não passa.
export function EntradaEditorial({ mensagem }: { mensagem?: string | null }) {
  return (
    <div className={styles.entrada}>
      {mensagem && (
        <div className={styles.erro} role="alert">
          {mensagem}
        </div>
      )}
      <SignIn routing="hash" forceRedirectUrl="/editorial" fallbackRedirectUrl="/editorial" />
      <p className={styles.ajuda}>Só contas liberadas pelo Carlos entram. Para ler as pregações não precisa de login.</p>
    </div>
  );
}
