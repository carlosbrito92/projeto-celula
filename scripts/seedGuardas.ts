/** Linhas do banco cujo arquivo de origem não existe na pasta local (um truncate as apagaria sem recolocar). */
export function orfasNoBanco(noBanco: Array<string | null>, locais: string[]): string[] {
  const existentes = new Set(locais);
  return noBanco.map((a) => a ?? '(sem arquivo_origem)').filter((a) => a === '(sem arquivo_origem)' || !existentes.has(a));
}

/** Mensagem de erro se a cópia local não puder alimentar um seed completo; null se estiver ok. */
export function problemaDeCopiaLocal(branch: string, commitsAtras: number): string | null {
  if (branch !== 'main') {
    return `Você está na branch "${branch}". O seed completo só deve rodar na main (git checkout main).`;
  }
  if (commitsAtras > 0) {
    return `Sua main está ${commitsAtras} commit(s) atrás de origin/main. Rode: git pull origin main`;
  }
  return null;
}

export interface CredenciaisSeed {
  DATABASE_URL_SEED?: string;
  DATABASE_URL_SEED_QG?: string;
  DATABASE_URL_ADMIN?: string;
}

export type EscolhaCredencial = { url: string; ci: boolean } | { erro: string };

/**
 * Qual connection string o seed usa. `dirPai` é o diretório do arquivo no modo
 * seletivo (`pregacoes`, `quebra-gelos`, `utilitarios`) ou null no modo completo.
 * Com credencial de CI (role limitado) só o modo seletivo é aceito, e cada role
 * só serve para o seu conteúdo: pregações com DATABASE_URL_SEED, quebra-gelos e
 * utilitários com DATABASE_URL_SEED_QG. Sem credencial de CI, vale o owner.
 */
export function escolherCredencial(dirPai: string | null, env: CredenciaisSeed): EscolhaCredencial {
  const seed = env.DATABASE_URL_SEED || undefined;
  const seedQg = env.DATABASE_URL_SEED_QG || undefined;
  const admin = env.DATABASE_URL_ADMIN || undefined;
  const ci = seed !== undefined || seedQg !== undefined;

  if (!ci) {
    return admin
      ? { url: admin, ci: false }
      : { erro: 'Nem DATABASE_URL_SEED, DATABASE_URL_SEED_QG nem DATABASE_URL_ADMIN definida. Configure em .env.local e exporte antes de rodar.' };
  }
  if (dirPai === null) {
    return { erro: 'Com credencial de CI (DATABASE_URL_SEED/DATABASE_URL_SEED_QG) só o modo seletivo é permitido (nunca truncate). Passe o path de um .json.' };
  }
  if (dirPai === 'pregacoes') {
    return seed ? { url: seed, ci: true } : { erro: 'Pregações exigem DATABASE_URL_SEED (role pregacoes_seed), que não está definida.' };
  }
  if (dirPai === 'quebra-gelos' || dirPai === 'utilitarios') {
    return seedQg
      ? { url: seedQg, ci: true }
      : { erro: 'Quebra-gelos e utilitários exigem DATABASE_URL_SEED_QG (role quebra_gelos_seed), que não está definida.' };
  }
  return { erro: `Com credencial de CI só arquivos de content/pregacoes/, content/quebra-gelos/ e content/utilitarios/ são aceitos (recebido: ${dirPai}/).` };
}
