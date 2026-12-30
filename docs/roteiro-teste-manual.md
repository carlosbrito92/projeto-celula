# Roteiro de teste manual (aparelho real)

O que os testes automáticos e o Chromium emulado **não** conseguem confirmar: leitor de tela, WebView do Capacitor, aparelho físico, rede de verdade. Cada item diz o que fazer e o que deve acontecer. Marque `[x]` se passou; se falhou, anote o aparelho, a versão do Android/iOS e o que apareceu na tela (print ajuda).

Tempo estimado: ~40 min para o bloco A (celular Android), +15 min por bloco extra.

---

## 0. Antes de começar

**Aparelhos** (o ideal é cobrir os três; o mínimo é o primeiro):
1. Um Android de entrada ou de uns 3 anos, com **Chrome**.
2. O **APK** instalado no tablet/celular Android (o mesmo canal de distribuição de sempre).
3. Um iPhone/iPad com Safari, se tiver acesso (o app nunca foi buildado para iOS; aqui só vale o site/PWA).

**Versão certa antes de testar** (o erro mais comum é testar uma versão velha, já aconteceu duas vezes — ver `CLAUDE.md`, hurdles de 2026-08-16 e 2026-11-12):
- Site: confira que o PR #122 e o #123 foram mergeados e que a Vercel terminou o deploy (a Vercel manda o aviso).
- APK: **rebuilde** depois do merge (`npm run build && npx cap sync android` e `./gradlew assembleDebug`, com JDK 21 via `sdk env`). O APK leva a casca do app dentro dele, não busca do site. Desinstale o antigo antes de instalar.
- **Não use "limpar dados do site"** para forçar atualização: isso apaga as anotações pessoais. Para um teste do zero, use uma **aba anônima** (Chrome) ou um perfil novo.

**Conferir que a API nova está no ar** (no computador):
```
curl -s "https://projeto-celula.vercel.app/api/pregacoes?resumo=1" | wc -c
```
Esperado: cerca de **25 000** (as colunas da linha mais ~14 KB de conteúdo; sem compressão). Se vier perto de 750 000, a Fase 4 ainda não está em produção e o item E abaixo não vale. (Conferido em produção em 2026-12-30: 24 941.)

---

## A. Sem internet (Fases 1 e 2)

Use o site no Chrome (aba anônima) e depois repita no APK.

- [ ] **A1. Primeira abertura baixa tudo.** Com internet, abra o app e **espere ~10 segundos** na página inicial. Role até o fim da lista. Deve aparecer: *"Todas as mensagens estão salvas neste aparelho. Você pode ler sem internet."*
- [ ] **A2. Modo avião.** Ative o modo avião. Feche o app por completo (tire da lista de apps recentes) e abra de novo. A Biblioteca deve abrir com as mensagens, e no alto aparece *"Sem internet. O que já foi baixado continua disponível."*
- [ ] **A3. Pregação que você nunca abriu.** Ainda em modo avião, abra uma pregação **que nunca abriu antes** (escolha uma antiga, de outra série). Deve abrir normalmente, com o texto todo.
- [ ] **A4. Quebra-gelos e utilitários offline.** Abra "Qual é o Meu Número?" (quebra-gelos) e um utilitário (por exemplo, o cronômetro). Devem abrir e funcionar.
- [ ] **A5. Sem nada baixado, sem internet.** Num perfil/aba anônima **novos**, ative o modo avião **antes** de abrir o app. O navegador mostra a página de erro dele (esperado, o app nunca foi carregado). No APK, que leva a casca dentro, o app abre e deve mostrar *"Sem internet, e este conteúdo ainda não foi baixado neste aparelho. Conecte-se uma vez..."*.
- [ ] **A6. Voltar a internet atualiza.** Desligue o modo avião. O aviso de sem internet some sozinho. Abra a Biblioteca de novo e confira que continua tudo certo.
- [ ] **A7. Conteúdo novo chega.** Depois de publicar uma pregação ou quebra-gelo novo (e o seed rodar), abra o app **com internet**, feche e abra de novo: o novo deve aparecer (pode levar uma abertura a mais, por causa do cache; isso é esperado).

Anote: o app **no APK** guardou o conteúdo? (WebView do Capacitor com service worker nunca foi testado.) Se A1 não mostrar a mensagem de "salvas neste aparelho" no APK, é um achado importante: me avise.

---

## B. Tamanho do texto e cores (Fase 3)

- [ ] **B1. Achar os ajustes.** Na página inicial, o ícone **"Aa"** no alto abre "Ajustes de exibição". Dá para achar sem ajuda? (Se alguém de 50+ não achar, é problema de descoberta, não de código.)
- [ ] **B2. Cada tamanho.** Escolha **Máximo**. Percorra: página inicial, quebra-gelos, utilitários, uma pregação, Como usar. Procure: texto cortado, botão fora da tela, **rolagem para o lado** (não pode ter), palavra estourando o cartão.
- [ ] **B3. Barra de baixo.** No texto Máximo, as três abas (Pregações, Quebra-gelos, Utilitários) devem caber e ser legíveis.
- [ ] **B4. Cada cor.** Teste **Clara**, **Alto contraste** e **Seguir o aparelho**. Em cada uma, abra uma pregação: o texto deve ser fácil de ler. (Na Clara e no Alto contraste, a leitura usa cores neutras no lugar das cores da série. Isso é de propósito.)
- [ ] **B5. Persistência.** Escolha Máximo + Alto contraste, feche o app por completo e abra de novo. A escolha deve continuar, e a tela **não pode piscar** no tamanho/cores antigos ao abrir.
- [ ] **B6. Junto com o do sistema.** Em Configurações do Android → Tela → Tamanho da fonte, ponha o maior. Abra o app: nada deve quebrar (o texto pode ficar ainda maior).
- [ ] **B7. Modo escuro/claro do sistema.** Com "Seguir o aparelho" ligado, alterne o modo escuro do Android e volte ao app: ele acompanha.
- [ ] **B8. Zoom com os dedos.** Em qualquer tela, faça o gesto de pinça. Deve ampliar. Dê **dois toques rápidos numa carta do Spicy** (em `/v2/spicy`): deve jogar a carta, **sem** dar zoom.
- [ ] **B9. Luz do sol.** Se puder, teste ao ar livre com a tela clara e o brilho no máximo. Qual aparência fica melhor?

---

## C. Leitor de tela (TalkBack no Android / VoiceOver no iPhone)

Esta é a parte que nenhum teste automático cobre. Ative: Android → Configurações → Acessibilidade → TalkBack. iPhone → Ajustes → Acessibilidade → VoiceOver. Navegue **deslizando para a direita** (próximo item) e **tocando duas vezes** (ativar).

- [ ] **C1. Página inicial.** Ao abrir, o leitor anuncia o título "Pregações"? Os ícones do cabeçalho (Ajustes de exibição, Como usar, Painel Editorial) são lidos com **nome**, e não como "botão" ou "link" sem nome?
- [ ] **C2. Cartões.** Cada cartão lê título, série e pregador de forma compreensível, e como **link**?
- [ ] **C3. Abas de baixo.** Anuncia "Pregações, Quebra-gelos, Utilitários" e diz qual está selecionada?
- [ ] **C4. Leitura de uma pregação.** Dá para chegar aos botões "Aa", "⋯" e ao seletor de pontos? Os títulos de cada ponto são anunciados como títulos (use o gesto de "pular por títulos")?
- [ ] **C5. Ajustes de exibição.** As opções são lidas como botões de rádio ("Normal, selecionado, 1 de 4")? Ao escolher, anuncia a mudança?
- [ ] **C6. Aviso de sem internet.** Em modo avião, o leitor anuncia o aviso sozinho?
- [ ] **C7. Algo confuso ou mudo?** Anote qualquer coisa que o leitor leia mal, leia sem sentido ou pule.

---

## D. Só no APK (WebView do Capacitor)

- [ ] **D1. Abre e mostra o conteúdo.** Primeira abertura com internet: Biblioteca carrega, sem tela em branco.
- [ ] **D2. Botão voltar do Android.** Na Leitura, voltar leva à Biblioteca (não fecha o app).
- [ ] **D3. Retomar depois de fechar.** Na Leitura, feche o app, reabra: deve voltar para a pregação (rota persistida).
- [ ] **D4. QR do "Jogar pelo Celular".** O QR deve apontar para `https://projeto-celula.vercel.app/...`, **não** para `localhost`. Escaneie com outro celular.
- [ ] **D5. PDF.** Em uma pregação: "⋯" → "Exportar como PDF". O arquivo baixa? Abre? (Pendência antiga: o download no WebView nunca foi confirmado em aparelho.)
- [ ] **D6. Imagem para stories.** Toque em "Criar imagem" num versículo e use **Compartilhar**: abre a janela de compartilhar do Android? Se não abrir, deve baixar o PNG.
- [ ] **D7. Painel Editorial (login).** `/editorial`: o login por e-mail (Clerk) funciona dentro do APK? (Também nunca testado; o painel foi pensado para o navegador.)
- [ ] **D8. Anotações.** Ative "Anotar no texto", selecione um trecho e destaque. Fica salvo ao sair e voltar?

---

## E. Rapidez (Fase 4) — só depois do deploy

- [ ] **E1. Primeira abertura em 4G.** Com dados móveis (não Wi‑Fi), abra o site em aba anônima e conte: em quantos segundos aparecem os **cartões**? (Meta: perto de 2,5 s; se passar de 5 s, anote.)
- [ ] **E2. Segunda abertura.** Feche e abra de novo: deve ser quase instantâneo.
- [ ] **E3. Rede ruim.** Se puder, teste com sinal fraco (elevador, garagem): o app deve mostrar o esqueleto de carregamento e depois o conteúdo, sem ficar em branco.

---

## F. Conferência de versão (rápido, no computador)

- [x] **F1.** `curl -s "https://projeto-celula.vercel.app/api/pregacoes?resumo=1" | wc -c` → cerca de 25 000 (conferido: 24 941).
- [x] **F2.** Duas vezes seguidas: `curl -s -D - -o /dev/null "https://projeto-celula.vercel.app/api/pregacoes?resumo=1" | grep -iE "x-vercel-cache|^age"` → `x-vercel-cache: HIT` e `age` crescendo (conferido). Não procure `s-maxage` no cabeçalho: a Vercel o consome e entrega ao navegador só `max-age=0`.
- [x] **F3.** `https://projeto-celula.vercel.app/robots.txt` mostra `User-agent: *` (conferido).

---

## G. Jogos pelo celular: Spicy e Artista Impostor

Precisa de **2 ou 3 aparelhos** (um organizador, os demais entram pelo QR). Faça uma vez com o texto **Normal** e outra com **Grande/Máximo** (Ajustes de exibição), porque a escala de texto agora vale também nas telas dos jogos e nunca foi auditada ali.

**Spicy** (`/v2/spicy`, ou pelo quebra-gelo "Spicy"):
- [ ] **G1. Entrar e começar.** Organizador cria a sala; os outros escaneiam o QR e entram com nome. A lista de participantes aparece sem "fantasma", e "Iniciar" funciona.
- [ ] **G2. Duplo toque na carta.** Dê **dois toques rápidos** numa carta da sua mão: ela deve ser jogada/declarada. **A página não pode dar zoom.** Se der zoom ou não reagir, é o item mais importante desta lista (era o motivo do zoom travado antes).
- [ ] **G3. Um toque só.** Um toque seleciona a carta (ela sobe); não joga sozinha.
- [ ] **G4. Pinça.** Fora da mão de cartas, o gesto de pinça amplia a tela (agora é permitido).
- [ ] **G5. Desafiar e copiar.** Desafie uma jogada; teste "Copy Cat" se a variante estiver ligada. Sem crash nem tela branca.
- [ ] **G6. Texto Máximo.** A mão de cartas, o placar e os botões cabem na tela? Nada cortado, nada fora da tela, sem rolagem lateral?
- [ ] **G7. Reconexão.** Feche e reabra o app de um jogador no meio da partida: volta para o jogo.

**Artista Impostor** (`/v2/artista-impostor`):
- [ ] **G8. Revelar o papel.** Cada jogador vê o seu papel (impostor ou palavra) e confirma "Vamos desenhar".
- [ ] **G9. Desenhar com o dedo.** O traço aparece nos outros aparelhos. **Enquanto desenha, a página não pode rolar nem dar zoom.**
- [ ] **G10. Votar e resultado.** Votação digital, contagem "X de Y votaram", resultado sem expor o voto individual, "Jogar outra rodada".
- [ ] **G11. Texto Máximo.** A tela de votação e a de resultado cabem sem estourar? Nomes compridos quebram linha em vez de empurrar a tela?
- [ ] **G12. Nome comprido.** Entre com um nome de uns 25 caracteres: aparece inteiro, sem quebrar o layout.

Nos dois jogos, anote o que sentir de estranho no toque (atraso, zoom indesejado, carta que não responde).

---

## Como me passar o resultado

Mande uma lista simples, por exemplo:

```
Aparelho: Galaxy A14, Android 14, Chrome 131 + APK v0.x
A1 ok · A2 ok · A3 FALHOU (pregação "X" deu "não encontrada") · ...
B2 ok · B5 FALHOU (piscou no tamanho antigo ao abrir) ...
C4 confuso: o botão "⋯" é lido como "botão" sem nome
```

Para cada falha: o item, o aparelho, o que você esperava e o que viu. Com isso eu corrijo e registro em `docs/progresso.md`, e o que passar vira **confirmado em aparelho** (hoje está marcado como "não testado").
