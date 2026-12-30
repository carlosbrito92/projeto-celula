import { resolveTema } from '../themes/registry';
import type { PregacaoResumo } from './types';

// Organização da página inicial (Biblioteca): destaque, séries agrupadas com os
// capítulos em ordem, e o resto ("Outras mensagens"). Funções puras; a lista
// chega já ordenada por data desc (usePregacoes/ordenarPregacoes).

export const SERIE_AVULSA = 'Avulsa';

export interface Serie {
  nome: string;
  /** Cor de acento do tema da série: só faixa e selo, nunca a tipografia. */
  cor: string;
  /** Capítulos em ordem de leitura (data asc; sem data por último). */
  itens: PregacaoResumo[];
  /** Faixa das mensagens soltas (avulsas e séries de uma mensagem só), da mais nova para a mais antiga. */
  avulsas?: true;
}

export interface Inicio {
  /** Mensagens do dia mais recente (até 3). Com uma só, é o "mais recente" de sempre. */
  destaques: PregacaoResumo[];
  /** "YYYY-MM-DD" do dia dos destaques; null quando a mais recente não tem data. */
  dia: string | null;
  /** Faixas abaixo do destaque, na ordem da mensagem mais nova de cada uma. */
  faixas: Serie[];
}

export const NOME_AVULSAS = 'Mensagens avulsas';
const MAX_DESTAQUES = 3;

/** "2026-12-06T03:00:00.000Z" ou "2026-12-06" -> "2026-12-06"; sem data válida, null. */
function diaDe(iso: string | null | undefined): string | null {
  const m = iso ? /^(\d{4}-\d{2}-\d{2})(?:$|T)/.exec(iso) : null;
  return m ? m[1] : null;
}

export function corDaPregacao(p: PregacaoResumo): string {
  return resolveTema(p.serie, p.conteudo?.metadados?.tema_override).cores.accent1;
}

function emOrdemDeLeitura(itens: PregacaoResumo[]): PregacaoResumo[] {
  return [...itens].sort((a, b) => {
    if (a.data && b.data) return a.data.localeCompare(b.data);
    if (a.data) return -1;
    if (b.data) return 1;
    return a.created_at.localeCompare(b.created_at);
  });
}

/** Séries na ordem da mensagem mais recente de cada uma; "Avulsa" e sem série ficam de fora. */
export function agruparPorSerie(pregacoes: PregacaoResumo[]): Serie[] {
  const grupos = new Map<string, PregacaoResumo[]>();
  for (const p of pregacoes) {
    if (!p.serie || p.serie === SERIE_AVULSA) continue;
    grupos.set(p.serie, [...(grupos.get(p.serie) ?? []), p]);
  }
  return [...grupos.entries()].map(([nome, itens]) => ({ nome, cor: corDaPregacao(itens[0]), itens: emOrdemDeLeitura(itens) }));
}

/**
 * Destaque = todas as mensagens do dia mais recente (duas avulsas no mesmo domingo
 * não disputam o lugar). Abaixo: uma faixa por série com 2+ mensagens e uma de
 * mensagens avulsas, ordenadas pela mensagem mais nova de cada uma.
 */
export function montarInicio(pregacoes: PregacaoResumo[]): Inicio {
  const dia = diaDe(pregacoes[0]?.data);
  const destaques = dia
    ? pregacoes.filter((p) => diaDe(p.data) === dia).slice(0, MAX_DESTAQUES)
    : pregacoes.slice(0, 1);
  const idsDestaque = new Set(destaques.map((p) => p.id));

  const series = agruparPorSerie(pregacoes).filter((s) => s.itens.length >= 2);
  const idsEmSerie = new Set(series.flatMap((s) => s.itens.map((p) => p.id)));
  const soltas = pregacoes.filter((p) => !idsDestaque.has(p.id) && !idsEmSerie.has(p.id));

  const posicao = (p: PregacaoResumo) => pregacoes.indexOf(p);
  const faixas = [
    ...series.map((s) => ({ faixa: s, pos: Math.min(...s.itens.map(posicao)) })),
    ...(soltas.length > 0
      ? [{ faixa: { nome: NOME_AVULSAS, cor: corDaPregacao(soltas[0]), itens: soltas, avulsas: true as const }, pos: posicao(soltas[0]) }]
      : []),
  ]
    .sort((a, b) => a.pos - b.pos)
    .map((x) => x.faixa);

  return { destaques, dia: dia && destaques.length > 0 ? dia : null, faixas };
}

const DIAS_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const MESES_EXTENSO = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/** "2026-12-06" (ou timestamp) -> "Domingo, 6 de dezembro" (com o ano só quando não é o corrente). */
export function tituloDoDia(dia: string, hoje: Date = new Date()): string {
  const [ano, mes, d] = (diaDe(dia) ?? dia).split('-').map(Number);
  const semana = DIAS_SEMANA[new Date(Date.UTC(ano, mes - 1, d)).getUTCDay()];
  const sufixo = ano === hoje.getFullYear() ? '' : ` de ${ano}`;
  return `${semana}, ${d} de ${MESES_EXTENSO[mes - 1]}${sufixo}`;
}

/** Nomes para os chips de filtro: séries por recência, "Avulsa" por último se existir. */
export function seriesDoFiltro(pregacoes: PregacaoResumo[]): string[] {
  const nomes = agruparPorSerie(pregacoes).map((s) => s.nome);
  return pregacoes.some((p) => !p.serie || p.serie === SERIE_AVULSA) ? [...nomes, SERIE_AVULSA] : nomes;
}

/** Mensagens de uma série em ordem de leitura ("Avulsa" inclui as sem série). */
export function daSerie(pregacoes: PregacaoResumo[], serie: string): PregacaoResumo[] {
  if (serie === SERIE_AVULSA) return pregacoes.filter((p) => !p.serie || p.serie === SERIE_AVULSA);
  return emOrdemDeLeitura(pregacoes.filter((p) => p.serie === serie));
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** "2026-11-08" ou "2026-11-08T00:00:00.000Z" -> "8 nov 2026"; sem data válida, o texto de reserva. */
export function dataCurta(iso: string | null | undefined, reserva?: string | null): string | null {
  const m = iso ? /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(iso) : null;
  if (!m) return reserva?.trim() || null;
  return `${Number(m[3])} ${MESES[Number(m[2]) - 1]} ${m[1]}`;
}

/** "Pastor Pedro Estrella" -> "Pr. Pedro Estrella"; "Pastora Anaily" -> "Pra. Anaily". */
export function pregadorCurto(nome: string | null | undefined): string | null {
  if (!nome?.trim()) return null;
  return nome.trim().replace(/^Pastora\s+/i, 'Pra. ').replace(/^Pastor\s+/i, 'Pr. ');
}

/** "Capítulo 5 — Encerramento" -> "Cap. 5 · Encerramento". Igual ao tema (dado repetido) ou vazio: null. */
export function capituloCurto(p: Pick<PregacaoResumo, 'capitulo' | 'tema'>): string | null {
  const c = p.capitulo?.trim();
  if (!c || c === p.tema) return null;
  return c.replace(/^Capítulo\s+/i, 'Cap. ').replace(/\s+[—–-]\s+/g, ' · ');
}
