// Conteúdo da página "Privacidade" (/privacidade). Texto em dado, como em
// comoUsar.ts: mudou o que o app guarda ou envia, muda aqui na mesma PR.
// Sem emoji e sem travessão (design-skill, checklist Anti-AI look).

export interface SecaoPrivacidade {
  id: string;
  titulo: string;
  paragrafos?: readonly string[];
  itens?: readonly string[];
}

export const PRIVACIDADE_ATUALIZADA_EM = '2 de dezembro de 2026';

export const RESUMO_PRIVACIDADE =
  'O app não tem login e não pede seu nome, e-mail ou telefone. O que você grifa, anota e digita fica no seu aparelho.';

export const CONTATO_PRIVACIDADE = {
  email: 'carloscarlos2940@gmail.com',
  whatsapp: 'carlosbrito1992',
};

export const SECOES_PRIVACIDADE: readonly SecaoPrivacidade[] = [
  {
    id: 'no-aparelho',
    titulo: 'O que fica só no seu aparelho',
    paragrafos: ['Fica guardado no navegador ou no app deste aparelho. Nada disso é enviado para nós.'],
    itens: [
      'Seus grifos e notas nas pregações.',
      'A última pregação que você abriu, para o "Continuar lendo".',
      'Os nomes que você digita nos sorteios, para não digitar de novo.',
      'As perguntas já sorteadas no Papo Furado.',
      'As dicas que você já viu.',
      'Os resultados de sorteio e cronômetro: ficam só na tela e somem ao fechar.',
    ],
  },
  {
    id: 'sai-do-aparelho',
    titulo: 'O que sai do aparelho',
    paragrafos: [
      'Ao abrir o app, ele pede as pregações e os quebra-gelos ao nosso servidor. Como em qualquer site, o provedor de hospedagem (Vercel) recebe o endereço de rede do aparelho nessa visita.',
      'As fontes das pregações vêm do Google Fonts, então o Google também recebe o endereço de rede quando elas carregam.',
      'Nos jogos pelo celular (Quem Sou Eu, Artista Impostor e Spicy), o nome que você digita e as jogadas passam pelo serviço Playroom enquanto a sala existe. A sala é apagada quando todo mundo sai.',
    ],
  },
  {
    id: 'medicao',
    titulo: 'Medição de uso',
    paragrafos: [
      'Usamos o Vercel Web Analytics para saber quais recursos as pessoas usam, por exemplo quantas vezes o modo de anotação foi ligado ou uma imagem para stories foi aberta. Só o nome do evento é registrado.',
      'O texto das suas anotações, os nomes dos sorteios e qualquer dado que identifique você não entram na medição.',
    ],
  },
  {
    id: 'apagar',
    titulo: 'Como apagar seus dados',
    itens: [
      'Grifos e notas: abra "Minhas anotações" no menu da pregação e apague um a um.',
      'Tudo de uma vez, no navegador: limpe os dados do site nas configurações. Isso apaga também grifos e notas, então salve em PDF antes se quiser guardá-los.',
      'No app Android: Configurações, Apps, Projeto Célula, Armazenamento, Limpar armazenamento.',
    ],
  },
  {
    id: 'contato',
    titulo: 'Dúvidas',
    paragrafos: [
      'Se algo aqui estiver diferente do que o app faz, ou se você quiser tirar uma dúvida ou pedir para apagar algo, escreva por e-mail.',
      'Para uma resposta mais rápida, chame no WhatsApp, pelo usuário carlosbrito1992.',
    ],
  },
];
