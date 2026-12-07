# Estilos de Pregação — Registro de Temas por Série

> Extraído do markdown original de geração de resumos (`geracao-pregacao.md`, seção "Registro de Estilos"). Aqui os estilos deixam de ser referência de código HTML/CSS para copiar manualmente e passam a ser **definições de tema** consumidas pela plataforma — cada série aponta para um tema, e qualquer pregação daquela série herda automaticamente paleta, tipografia e variantes de componente.

## Como este documento funciona

Cada estilo abaixo corresponde a um **tema**. Um tema define:
- Paleta de cores (variáveis)
- Tipografia (display + corpo)
- Quais componentes visuais estão disponíveis e suas variantes
- Decisões editoriais que orientam quando/como cada componente é usado

Quando uma pregação nova é gerada (ver `geracao-pregacao.md`), o conteúdo (JSON) não carrega nenhuma informação de estilo — apenas referencia a **Série**. A plataforma resolve `Série → tema` e aplica a paleta/componentes correspondentes no momento da renderização.

**Regra de herança retroativa:** se uma referência visual oficial de uma série surge depois que mensagens daquela série já foram publicadas com uma paleta editorial provisória (sem referência visual), o tema da série é atualizado e **todas as pregações da série herdam a mudança automaticamente** — não é necessário reprocessar o conteúdo de cada mensagem. Este é o caso documentado do Estilo #5 → #5b (*Religião Tóxica*).

**Regra de fallback:** pregações sem série (`Avulsa`) usam o tema **Padrão MINC** por padrão, ou podem apontar explicitamente para qualquer um dos temas registrados abaixo.

### Resolução de tema — mecanismo concreto

Identificado como lacuna real na calibração de "Jamais Será em Vão" (série `Avulsa`, mas conteúdo/paleta do Estilo #3): a regra acima existia em prosa, mas nunca virou campo de fato no schema JSON. Resolução:

1. Se `metadados.tema_override` estiver presente (ver `geracao-pregacao.md`), usar esse tema, independente da `serie`.
2. Senão, resolver `serie → tema` normalmente (cada série tem um tema associado, documentado nas seções abaixo).
3. Senão (série sem tema associado, tipicamente `Avulsa` sem override), usar **Padrão MINC**.

`tema_override` deve conter o nome exato de um tema já registrado neste documento (ex: `"Estilo #3"`) — nunca uma paleta inline solta no JSON de conteúdo. Se a pregação avulsa precisar de uma identidade visual que ainda não existe como tema registrado, o caminho é o workflow de criação de tema (seção acima), não inventar cores ad-hoc no JSON.

---

## Workflow: criando o tema de uma série nova

Processo repetível para quando uma série nova de pregações surgir, formalizando o que já era feito manualmente para os 5 temas abaixo.

### 1. Critério — a série precisa de tema próprio?

Nem toda série ganha tema novo. Critério: **só quando há identidade visual própria e forte o suficiente pra justificar** (arte de palco, projeção, lettering característico, esquema de cor evidente). Séries sem identidade visual distinta usam o tema **Padrão MINC** ou reaproveitam um tema já registrado que combine com o tom do conteúdo — não criam tema novo por padrão.

### 2. Input — fotos de referência

Mesmo processo de sempre: fotos tiradas do palco/telão durante o culto (backdrop, projeção de título, versículos projetados, elementos gráficos do evento).

### 3. Extração assistida por IA

As fotos são anexadas à IA (Claude) com a instrução de:
- Identificar as **cores dominantes** da arte oficial e sugerir a paleta completa — seguindo a mesma lógica estrutural dos temas já registrados: `--bg` (fundo escuro, tom derivado da cor principal), `--surface`/`--surface2` (variações mais claras do fundo), `--border`, `--text`/`--muted`, e os acentos primário/secundário extraídos diretamente da arte, cada um com sua variante `-dim` para bordas e fundos de tag.
- Sugerir **tipografia compatível** com o peso e estilo do lettering visto nas fotos (ex: lettering condensado bold → algo na linha de `Barlow Condensed`, como no Estilo #4; serifada elegante → linha de `Cormorant Garamond`/`Playfair Display`/`Lora`, dependendo do peso).
- Indicar se **algum componente visual novo** parece necessário para representar um elemento gráfico marcante da arte (ex: o `.verb-block` nasceu de um slide de conjugação verbal específico da série Igrejar; o `.label-box` nasceu da estética de "ficha técnica" de Religião Tóxica). Nem toda série precisa de componente novo — muitas usam só os componentes universais com a paleta nova.
- O objetivo declarado da extração é **alcançar a mesma fonte e cores da arte oficial** o mais fielmente possível — não uma interpretação livre.

### 4. Validação

Carlos revisa a sugestão e ajusta o que for necessário antes de registrar.

### 5. Registro como novo tema

O tema aprovado é adicionado a este documento, seguindo a mesma estrutura dos temas existentes: Origem, Paleta (tabela), Tipografia, Componentes e variantes específicas, Decisões editoriais. Se algum `componente_tema` novo foi introduzido, seu payload (formato de `dados`) é documentado junto, como já feito para `stage`, `diagnostico`, `versus`, etc.

### 6. Vínculo Série → Tema

Uma vez registrado, o tema fica disponível para qualquer pregação daquela série via o campo `metadados.serie` do JSON de conteúdo (ver `geracao-pregacao.md`) — a plataforma resolve a ligação automaticamente, sem precisar reprocessar conteúdo já gerado.

> **Nota:** este workflow também é o que se aplica ao caso de herança retroativa (regra acima) — quando uma arte oficial chega depois de uma paleta editorial provisória já estar em uso, o processo é o mesmo (passos 2–5), só que atualizando um tema existente em vez de criar um novo.

---

## Tema: Padrão MINC (fallback)

Aplicado a qualquer pregação avulsa sem personalização explícita.

### Paleta

| Variável | Valor | Uso |
|---|---|---|
| `--bg` | `#0a0805` | Fundo geral (preto quente) |
| `--surface` | `#111009` | Header, footer, cards |
| `--surface2` | `#1a1610` | Blocos de versículo, seções internas |
| `--border` | `#2a2318` | Bordas e separadores |
| `--text` | `#e8e0d4` | Texto principal (bege claro) |
| `--muted` | `#6b5f50` | Texto secundário, referências |
| `--accent1` | `#e8720c` | Destaque primário — laranja MINC |
| `--accent2` | `#f4b06a` | Destaque secundário — laranja suave |
| `--accent-dim` | `#3d2008` | Bordas de ênfase, fundos de tags |
| `--tag-bg` | `#1e1008` | Fundo de badges e etiquetas |

**Racional:** identidade MINC usa fundo escuro com laranja vibrante — energia, urgência, calor. Esquema monocromático quente mantém seriedade teológica sem perder identidade da casa.

### Tipografia

| Função | Família |
|---|---|
| Display / Títulos | `Cormorant Garamond` |
| Corpo / Interface | `Inter` |

### Componentes disponíveis

Todo tema deve suportar o conjunto de componentes obrigatórios (ver seção "Componentes universais" ao final deste documento). O tema Padrão MINC usa a versão base de cada um, sem variantes de cor adicionais.

---

## Tema: Estilo #1 — Maio de Salvação

**Origem:** Fotografias do palco — gradiente vermelho-rosa-roxo, título em verde-lima projetado, versículos em lilás-azulado.
**Uso:** série/evento *Maio de Salvação*.

### Paleta

| Variável | Valor | Origem / Uso |
|---|---|---|
| `--bg` | `#0d0610` | Fundo geral — preto arroxeado profundo |
| `--surface` | `#160b1a` | Header, footer |
| `--surface2` | `#1e1026` | Blocos de versículo, cards |
| `--border` | `#2e1a3a` | Bordas e separadores |
| `--text` | `#f0eaf8` | Texto principal |
| `--muted` | `#8a7299` | Referências, labels |
| `--lime` | `#b8e86e` | Acento primário — do título projetado |
| `--lilac` | `#8ba7f5` | Acento secundário — dos textos de tela |
| `--rose` | `#e8507a` | Acento de alerta / ênfase negativa |
| `--lime-dim` | `#2a3a10` | Bordas/fundos de tags lime |
| `--lilac-dim` | `#1a2458` | Bordas de versículos, tags lilás |
| `--rose-dim` | `#3a1020` | Fundos de callouts de alerta |

**Gradiente de fundo:** `linear-gradient(135deg, #1a0820 0%, #2d0e2a 40%, #1a1035 100%)`, `background-attachment: fixed`.
**Textura:** noise overlay via SVG inline, `opacity: .4`.

### Tipografia

| Função | Família | Pesos |
|---|---|---|
| Display | `Cormorant Garamond` | 400, 600, 700 (+ itálico) |
| Corpo | `DM Sans` | 300, 400, 500, 600 |

### Componentes e variantes específicas deste tema

- **`.stage`** (Stage Callout) — introduzido neste tema. Imita visualmente uma projeção de palco. Fundo com gradiente horizontal escuro, borda esquerda gradiente lime→lilac (3px), label superior maiúsculo em `--lime`, título em Cormorant 1.55rem/600, subtítulo em DM Sans 300 cor `--lilac`.
  **Payload (`componente_tema`, variante `stage`):** `{ "label": "string curta, ex: 'Promessa de Deus'", "frase": "string — a frase projetada", "subtitulo": "referência bíblica + contexto curto" }`
- **`.callout`** com 3 variantes: padrão (borda `--lime`), `.lilac` (borda `--lilac`), `.rose` (borda `--rose`, usado para alertas/crenças errôneas).
- **`.verse`** com 3 variantes: padrão (`--lilac-dim`), `.lime` (`--lime-dim`), `.rose` (`--rose-dim`).
- **`.sec-bar`** com 3 variantes: padrão (lime), `.lilac`, `.rose`.
- **Bloco `00`** (ou símbolo `✦`) — seção de fundação teológica antes do "Ponto 1", quando há base extensa. Introduzido neste tema.
- **`map-grid`** — 4 colunas (2 em mobile), cards com `border-top: 3px solid var(--lilac-dim)`, transição de cor no hover.

### Decisões editoriais

- Três acentos simultâneos (lime/lilac/rose), cada um com semântica própria: lime = promessas/afirmações, lilac = paz/descanso, rose = alertas/correções.
- Badge de série no header quando identificável.
- Gradiente fixo no fundo para profundidade de scroll.

---

## Tema: Estilo #2 — Renovo'26

**Origem:** Identidade visual do evento — lettering 3D translúcido sobre quatro faixas verticais (verde, magenta, azul celeste, coral).
**Uso:** série/evento *Renovo'26*, contexto de liderança.

### Paleta

| Variável | Valor | Origem / Uso |
|---|---|---|
| `--bg` | `#080810` | Fundo geral — preto azulado |
| `--surface` | `#0f0f1a` | Header, footer |
| `--surface2` | `#141420` | Cards, blocos de versículo |
| `--border` | `#1e1e30` | Bordas e separadores |
| `--text` | `#f4f2ff` | Texto principal |
| `--muted` | `#6a6888` | Referências, labels |
| `--green` | `#3dd68c` | Faixa 1 — Justiça (identidade firme) |
| `--magenta` | `#f03e8a` | Faixa 2 — Paz (revelação da graça) |
| `--sky` | `#5ab4f5` | Faixa 3 — Alegria (leveza) |
| `--coral` | `#f5743a` | Faixa 4 — Conclusão e ênfases |
| `--green-dim` | `#0e2e1e` | Fundos/bordas acento verde |
| `--magenta-dim` | `#2e0a1a` | Fundos/bordas acento magenta |
| `--sky-dim` | `#0c1e2e` | Fundos/bordas acento azul |
| `--coral-dim` | `#2e1408` | Fundos/bordas acento coral |

**Semântica:** verde → Justiça/identidade/declarações de fé; magenta → Paz/graça/revelação; sky → Alegria/leveza/segurança; coral → Conclusão/ênfases finais/chamados.

### Tipografia

| Função | Família | Pesos |
|---|---|---|
| Display | `Playfair Display` | 700, 900 (+ itálico) |
| Corpo | `Sora` | 300, 400, 500, 600 |

### Componentes e variantes específicas deste tema

- **`.header-stripe` / `.footer-stripe`** — 4 faixas horizontais (verde·magenta·azul·coral), 6px no topo / 4px no rodapé. Réplica direta da identidade do evento.
- **`.stage`** com variantes `.g` (verde) e `.m` (magenta) — evolução do componente do Estilo #1.
- **Sufixo de cor por classe** em todos os componentes principais: `.verse.g/.m/.s/.c`, `.callout.g/.m/.s`, `.sec-bar.g/.m/.s/.c`, `.map-card.g/.m/.s`, `.kg/.km/.ks/.kc` (keywords).
- **`.renovo-note`** — banner de contexto de evento, discreto (sem borda lateral colorida), ícone + texto.
- **`map-grid`** — 3 colunas quando a mensagem tem 3 pilares; cada card herda cor do pilar via `.g/.m/.s`.

### Decisões editoriais

- Quatro acentos simultâneos — viável porque cada cor está atrelada a uma faixa visual que o público reconhece.
- Faixas no header/footer substituem logo/imagem para reforçar identidade do evento.
- Contexto de liderança documentado no banner de abertura.
- **Transcrição de baixa qualidade:** quando o áudio tem muito ruído, ancorar a reconstituição no texto-base bíblico, ilustrações centrais e estrutura do argumento (que tendem a sobreviver ao ruído) — nunca inventar conteúdo.

---

## Tema: Estilo #3 — Célula (Jamais Será em Vão)

**Origem:** Escolha editorial — sem referência de imagem de palco. Tom âmbar/dourado quente evocando fidelidade silenciosa e valor eterno.
**Uso:** resumos de célula a partir de anotações estruturadas (Modo B), sem transcrição.

### Paleta

| Variável | Valor | Uso |
|---|---|---|
| `--bg` | `#09080a` | Fundo geral |
| `--surface` | `#110f12` | Header, footer |
| `--surface2` | `#18151a` | Cards, blocos de versículo |
| `--border` | `#241e28` | Bordas e separadores |
| `--text` | `#f0eaf5` | Texto principal |
| `--muted` | `#6a5e72` | Referências, labels |
| `--gold` | `#f0b84a` | Acento primário — fidelidade, graça, valor eterno |
| `--gold-soft` | `#e8d09a` | Acento suave — destaque, frases-chave |
| `--gold-dim` | `#2e2208` | Bordas/fundos dourados |
| `--gold-glow` | `rgba(240,184,74,.08)` | Fundo de frase-chave e badge |
| `--plum` | `#c09ae0` | Acento frio — contrapontos, notas de célula |
| `--plum-dim` | `#1e1030` | Fundo de elementos lilás |

**Gradiente decorativo:** radial glow âmbar no topo, sutil, fixo.
**Linha do header:** gradiente linear dourado de borda a borda (substitui faixas multicoloridas dos estilos de evento).

### Tipografia

| Função | Família | Pesos |
|---|---|---|
| Display | `Lora` | 400, 600, 700 (+ itálico) |
| Corpo | `DM Sans` | 300, 400, 500, 600 |

`Lora` é mais intimista/legível em corpo de texto do que Playfair ou Cormorant — adequada para leitura contínua em contexto de célula, não apresentação de conferência.

### Componentes e variantes específicas deste tema

- **`.key-phrase`** — bloco horizontal centrado com aspas decorativas, para a frase-síntese de cada ponto (diferente do callout, que é atribuído ao pregador e alinhado à direita).
- **`.sec-header`** com número decorativo lateral — número grande (Lora 5rem) à esquerda, título à direita, em vez do padrão "número acima do título". Melhor para mensagens com 6+ pontos.
- **`.index-grid`** — grid 2×N com cards discretos listando os temas antes do conteúdo detalhado.
- **`.celula-box`** — nota final identificando quem anotou e quem compartilha, com sugestão de uso para a dinâmica do grupo. Usa acento `--plum`.
- **Navegação interna (índice + FAB)** — ver seção "Componentes universais" abaixo; este foi o tema onde o padrão foi originalmente especificado.

### Particularidades do Modo B com anotação estruturada (esboço completo)

Quando a fonte já chega como esboço organizado (texto-base, pontos numerados, frases-chave prontas): não requer reconstituição, apenas editorialização e formatação leve. Frases-chave do anotador são preservadas textualmente. Estrutura de pontos não deve ser reordenada nem comprimida.

### Decisões editoriais

- Paleta sem referência de imagem → escolha editorial baseada no tom (âmbar/dourado para fidelidade e valor eterno).
- Linha dourada discreta no header em vez de faixas — tom de célula, não de conferência.
- Nota de célula no rodapé identifica anotador e responsável pelo compartilhamento.

---

## Tema: Estilo #4 — Série Igrejar

**Origem:** Fotografias de projeção — fundo preto, lettering laranja-vermelho quente e branco puro, contraste duro, sem gradiente.
**Uso:** série *Igrejar*.

### Paleta

| Variável | Valor | Uso |
|---|---|---|
| `--bg` | `#080808` | Fundo geral — preto puro |
| `--surface` | `#0f0f0f` | Header, footer |
| `--surface2` | `#161616` | Cards, blocos de versículo |
| `--border` | `#242424` | Bordas e separadores |
| `--text` | `#f0f0f0` | Texto principal |
| `--muted` | `#5a5a5a` | Referências, labels |
| `--orange` | `#e84c1e` | Acento primário — laranja-vermelho das projeções |
| `--orange-s` | `#f5825a` | Laranja suave — destaques, subtítulos |
| `--orange-dim` | `#2e1008` | Bordas/fundos laranja |
| `--white` | `#ffffff` | Contraste máximo em títulos |

**Caráter:** monocromático escuro, um único acento — hierarquia construída por tipografia/peso, não por cor.
**Detalhe scanline:** `repeating-linear-gradient` sutil no header (`opacity: .012`), imitando telas LED de palco — usar só quando as fotos de referência tiverem esse padrão.
**Linha laranja no footer:** `border-top: 3px solid var(--orange)`.

### Tipografia

| Função | Família | Pesos |
|---|---|---|
| Display/Títulos | `Barlow Condensed` | 400, 600, 700, 800 (+ itálico) |
| Corpo | `Barlow` | 300, 400, 500 |

`Barlow Condensed` é adequada para identidades com lettering bold condensado (eventos, séries com comunicação visual forte). **Evitar em documentos de leitura longa** (célula, estudo) — preferir `Lora` ou `DM Sans` nesses casos.

**Importação:**
```html
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,400;0,600;0,700;0,800;1,700;1,800&family=Barlow:wght@300;400;500&display=swap" rel="stylesheet" />
```

### Componentes e variantes específicas deste tema

- **`.verb-block`** — réplica de slide de palco (título grande em dois tons + mini-grade de conjugação verbal). Princípio geral: quando as fotos de palco mostram um slide marcante (conjugação, diagrama, frase projetada em tipografia grande), reproduzir esse elemento no header cria reconhecimento imediato para quem esteve no culto.
  **Payload (variante `verb_block`):** `{ "label": "ex: 'Nova série:'", "verbo": "igrejar", "conjugacoes": [{ "pronome": "eu", "forma": "igrejo" }, "..."] }`
- ~~**`.poeiras-grid` / `.poeira-card`**~~ — **retirada em 2026-11-09** (decisão de Carlos): a variante `poeiras_grid` nunca teve renderer e o bloco sumia da leitura. Usos existentes migrados para `timeline` (PR #74); o validador do Painel Editorial rejeita a variante. Para itens paralelos com nome e descrição, usar `timeline`.
- **`.sec-eyebrow`** — rótulo maiúsculo acima do título de seção (função da seção: Fundação / Problema / Solução / Conclusão), em vez de referência abaixo do título. Útil para títulos longos.
- **Títulos de seção** em maiúsculas + itálico (Barlow Condensed 800) — não recomendado para estilos intimistas.
- **Navegação interna (índice + FAB)** — igual ao Estilo #3, cores usando `--orange`/`--orange-dim`.

### Decisões editoriais

- Um único acento (laranja + branco + preto), toda hierarquia resolvida por tipografia.
- Reprodução de slide de palco no header quando há elemento visual marcante.
- Grid de cards para listas paralelas de itens com peso equivalente.
- Contexto de série: quando é o primeiro episódio, badge/banner devem indicar que há mais conteúdo vindo.

---

## Tema: Estilo #6 — Uma Vez Salvo, Salvo Para Sempre

**Origem:** Arte oficial — tela do telão (bloco de "prova" com etiqueta datilografada e selo de cera vermelha sobre fundo pardo texturizado, faixa cinza-papel rasgado para o título) e pôster de Instagram (envelope kraft, título brush bold branco/vermelho, âncora do selo, etiqueta destacada com a frase-síntese da série).
**Uso:** série *Uma Vez Salvo, Salvo Para Sempre* — tema da segurança eterna da salvação.

### Paleta

> **Atualizado 2026-08-24** — revertida pra escura de novo. A versão "clareada" de 2026-08-22 (nunca chegou a ser vista renderizada antes de ir pro registry) ficou ruim no preview real do PR: Carlos avaliou que um tom mais próximo do preto (ainda partindo do marrom kraft, não cinza/preto puro) é mais confortável pra leitura. Valores voltam a ser os originais pré-08-22.

| Variável | Valor | Origem / Uso |
|---|---|---|
| `--bg` | `#1c140d` | Fundo geral — marrom kraft bem escuro, quase preto |
| `--surface` | `#241a10` | Header, footer |
| `--surface2` | `#2c2014` | Cards, blocos de versículo, boxes de analogia |
| `--border` | `#3d2e1c` | Bordas e separadores |
| `--text` | `#f0e4d0` | Texto principal — bege claro, tom de papel envelhecido |
| `--muted` | `#8a7358` | Referências, labels |
| `--kraft` | `#c9a876` | Acento neutro — o próprio tom do papel pardo, usado em fundos de etiqueta/faixa |
| `--seal` | `#9c1c1c` | Acento primário — vermelho do selo de cera |
| `--seal-soft` | `#d4544a` | Acento secundário — vermelho mais vivo, usado no destaque de palavra-chave (como o "SALVO" do pôster) |
| `--seal-dim` | `#3a1210` | Bordas/fundos do acento vermelho |
| `--seal-glow` | `rgba(156,28,28,.10)` | Glow decorativo, fundo do badge de série |

**`--seal`/`--seal-soft` são estritamente decorativos (2026-08-24, correção de Carlos após ver o preview real do PR) — nunca cor de fonte.** Vermelho saturado sobre o marrom kraft do tema tem contraste ruim pra leitura de texto corrido — o problema não é só o achado pontual de acessibilidade de 2026-08-22 (referência bíblica/badge, corrigido com +2px), é a combinação em si. Uso permitido: borda (`border-left`, `border-top-color`), fundo (badge, botão de ação ativo, progresso, CTA preenchido) — nunca `color` de texto/ícone. Todo lugar que usava `--seal`/`--seal-soft` como `color` (palavra-chave em negrito, números de índice/seção, badge de série, referência bíblica, ícones de navegação, frase-chave, labels de componente_tema) passa a usar `--text` (ênfase) ou `--muted` (rótulo secundário) — ver `ComponenteTemaRenderer.module.css`, `Keyword.module.css`, `Reading.module.css`, `BlockRenderer.module.css`, `SermonCard.module.css`, `ResumoCurtoOverlay.module.css`, todos com override escopado por `[data-tema="estilo-6-uma-vez-salvo"]`. Exceção: `.ctaCompleta` (botão "Ler pregação completa") — ali o vermelho é fundo do botão, o texto por cima usa `--bg`, não é o mesmo par de contraste.

**Racional:** a arte não usa gradiente nem textura "tecnológica" como as séries anteriores — é inteiramente analógica: papel, cera, fita adesiva, carimbo. A paleta reflete isso com tons terrosos e um único vermelho de acento, evitando qualquer cor "digital" (neon, saturação alta) que quebraria a metáfora de documento selado/prova física.

**Textura de fundo:** paper grain sutil (SVG noise ou textura de papel kraft em baixa opacidade) no `body::before`, reforçando a superfície de papel da arte oficial.

### Tipografia

| Função | Família | Pesos |
|---|---|---|
| Título de "prova" (etiqueta) | `Courier Prime` (ou `Space Mono`) | 400, 700 — datilografada, imitando a etiqueta batida à máquina |
| Título principal / display (só `header h1`) | `Kalam` ou `Caveat` (brush bold) | — segue o pôster de Instagram |
| Tudo mais (índice, títulos de seção, badges, CTAs, corpo) | `IBM Plex Sans` ou `Source Serif 4` | 300, 400, 500, 600 — segue a direção artística do telão |

**Resolução da tipografia principal (corrigido 2026-08-24, segunda rodada).** O título principal (`header h1`) usa o brush manuscrito do pôster de Instagram — é a peça de identidade mais reconhecível da série, funcionando como "assinatura" visual. **O brush é exclusivo do `h1`, sem exceção** — inclui não só `banner_intro.frase_sintese`/blocos de versículo (primeira correção, 2026-08-22) como também os títulos do índice grid e os títulos de seção durante o scroll (`.indiceTitulo`/`.secaoTitulo`), que a primeira correção deixou passar por herdarem `var(--font-display)` igual a tudo mais. Resolvido na raiz, não seletor por seletor: `Theme.fonteH1`/`Theme.pesoH1` (`src/themes/types.ts`) é um par de campos novo, opcional, exclusivo pro `header h1` — quando ausente (todo tema que não é o #6), cai em `fonteDisplay`/`pesoDisplay` como sempre. No Estilo #6, `fonteDisplay` virou a fonte sóbria (IBM Plex Sans) e `fonteH1` ficou com o Kalam — como quase tudo no app referencia `var(--font-display)`/`var(--font-display-weight)` (índice, `secaoTitulo`, badges, callouts, CTAs — em `Reading.module.css`, `SermonCard.module.css`, `BlockRenderer.module.css`, `ComponenteTemaRenderer.module.css`, `ResumoCurtoOverlay.module.css`), a inversão resolve todos esses pontos de uma vez, sem precisar de override escopado em cada arquivo. Só `.headerTitulo` (`Reading.module.css`) foi trocado explicitamente pra `var(--font-h1)`/`var(--font-h1-weight)`. Todo o restante do documento segue a direção artística do telão — mais sóbria e legível, adequada para leitura contínua. Essa divisão intencional replica a mesma lógica das artes originais: o pôster é a peça de divulgação/impacto, o telão é a peça de acompanhamento durante a pregação.

**Ajuste de acessibilidade (2026-08-22, superado em parte pela regra de 2026-08-24 acima):** o achado original (referência bíblica/badge de série com baixo contraste) motivou o +2px pontual — esse ajuste de tamanho continua valendo, mas a causa raiz (vermelho como cor de fonte) foi resolvida de forma mais ampla logo acima, não só nesses dois elementos.

### Componentes e variantes específicas deste tema

- **`.seal-badge`** — selo circular de cera com âncora, usado no header como elemento decorativo fixo (não muda por seção). Réplica do elemento gráfico mais reconhecível da arte.
- **`.prova-label`** — etiqueta com aparência de fita adesiva/papel rasgado, fundo `--kraft`, texto em `Courier Prime`, usada como `sec_eyebrow` visual para cada prova (substitui o `.sec-eyebrow` textual simples dos outros temas por um elemento com textura própria). Payload segue o campo `sec_eyebrow` universal (string) — a variante visual (fita/etiqueta) é resolvida pelo tema, não pelo JSON de conteúdo.
- **`.label-box`** (reaproveitado do Estilo #5b) — cabe bem aqui como "ficha" ou "selo de autenticidade" no header, já usado na calibração de teste deste tema (`campos`: questão central, provas apresentadas, base doutrinária).
- **Navegação interna** — segue a especificação universal de Leitura Contínua (ver seção ao final deste documento); cores do chip/progresso usando `--seal`/`--seal-dim`.

### Decisões editoriais

- **Tópicos nomeados como "provas"** — a série usa `sec_eyebrow: "Primeira Prova"`, `"Segunda Prova"`, `"Terceira Prova"` em vez de números ou nomes de bloco genéricos, refletindo a metáfora documental/jurídica da arte (selo, prova, envelope).
- **Paleta deliberadamente não-digital** — únicos acentos são tons terrosos + um vermelho de cera, sem neon ou saturação alta, para preservar a metáfora de documento físico selado.
- **Duas fontes de arte, papéis diferentes** — título principal segue o pôster (brush, impacto, divulgação); todo o restante segue o telão (sóbrio, legível, acompanhamento da pregação). Ver nota de resolução na seção Tipografia.

---

## Tema: Estilo #7 — Maranata

**Origem:** fotos do telão no culto de 8 de novembro de 2026 (slide "série Maranata" e slide do título "A volta de Jesus"). Céu azul-claro com nuvens de pôr do sol, lamparina de cobre enferrujada, trombeta, pássaros, padrão de cruzinhas brancas e um coração vermelho-alaranjado atrás do título.
**Uso:** série *Maranata* — seis domingos sobre a volta de Jesus (arrebatamento, grande tribulação, anticristo, tribunal de Cristo, milênio, nova Jerusalém).

### Paleta

**Primeiro tema claro do app.** A arte é luminosa (céu de dia, não noite), e escurecer o fundo descaracterizaria a série. O azul do telão foi clareado para leitura longa; o texto usa o oliva quase preto do lettering.

| Variável | Valor | Origem / Uso |
|---|---|---|
| `--bg` | `#dcebf3` | Céu do telão, mais claro para leitura contínua |
| `--surface` | `#e9f3f8` | Header, cards |
| `--surface2` | `#f4f9fc` | Blocos de versículo, analogia |
| `--border` | `#b4cfdc` | Bordas e separadores |
| `--text` | `#26291d` | Oliva quase preto do lettering "Maranata" |
| `--muted` | `#56646a` | Referências, metadados |
| `--accent1` | `#a3431c` | Cobre da lamparina — números, referências, bordas de destaque, CTA |
| `--accent2` | `#57552a` | Oliva do lettering — rótulos de componente |
| `--accent-alert` | `#b93a14` | Coração vermelho-alaranjado do slide do título |
| `--accent-dim` | `#efd4c2` | Pêssego das nuvens |
| `--tag-bg` | `#f1dccd` | Fundo do badge de série — sólido; transparente sobre o azul ficava cinza |

**Contraste:** `--accent1` e `--accent2` passam de 4.5:1 sobre `--bg`, então podem ser cor de texto (diferente da regra do Estilo #6).

### Tipografia

| Função | Família | Pesos |
|---|---|---|
| Display (título, índice, seções, callouts) | `Gloock` | 400 (único) — serifa de alto contraste e condensada, com serifas em cunha, a mais próxima do lettering "Maranata"/"A volta de Jesus" |
| Corpo | `Inter` | 400–700 |
| Rótulos | `JetBrains Mono` | 400, 500 |

Gloock não tem itálico: onde o app usa display em itálico (citações do `versus`), o navegador sintetiza.

### Componentes e variantes específicas deste tema

Nenhum componente novo. A primeira mensagem usa `label_box` no header (os dois momentos da volta e a condição), `timeline`, `versus`, `contraste` e `analogia`.

### Implementação

- `ThemeScope` passou a definir `color: var(--text)` no wrapper. Antes, textos sem cor própria (`.headerTitulo`, títulos do índice) herdavam a cor do `color-scheme: dark` do app, e no tema claro ficavam quase brancos sobre o céu. Nos temas escuros a mudança é imperceptível.
- O card da Biblioteca fica claro no meio dos outros, escuros: é a identidade da série, não um erro.

---

## Tema: Estilo #8 — Vença a Ansiedade

**Origem:** print do telão/painel da igreja no culto de 6 de dezembro de 2026 (slide "5. Crie o hábito de ouvir a Palavra", Lucas 10.42): fundo carvão quente texturizado, pincelada rosa-claro rasgada, numeral em vermelho framboesa, lettering monoespaçado em rosa-claro, com a palavra-chave em negrito. Rodapé do slide: "Uma igreja na cidade, para a cidade — 2026".
**Uso:** mensagem avulsa *Vença a Ansiedade* (`serie: "Avulsa"`, `tema_override: "Estilo #8"`). Reutilizável em outras mensagens avulsas com a mesma arte.

> **Nota de origem (superada pela paleta abaixo):** o pedido inicial era "preto, branco e vermelho sangue". A arte real do painel ficou diferente: carvão quente, rosa-claro e framboesa. Os valores abaixo vêm de amostragem do print (fundo `#36292B`, texto `#F7DFE0`, numeral `#DE2D57`, pincelada `#EBC5C6`); o fundo do app foi escurecido e os demais tons foram derivados. **Validar no preview real**, como no Estilo #6.

### Paleta

Tema escuro em **preto, branco e vermelho** (decisão de Carlos, 2026-12-06: mais simples e neutro, e a mensagem da noite pode ser outro avulso ou a continuação de Maranata). Os tons de grafite têm um traço quente, só para não ficar chapado. O rosa e o framboesa do telão não foram usados.

| Variável | Valor | Origem / Uso |
|---|---|---|
| `--bg` | `#161313` | Fundo geral — preto quente |
| `--surface` | `#1e1a1a` | Header, footer |
| `--surface2` | `#282323` | Cards, blocos de versículo, analogia |
| `--border` | `#3f3838` | Bordas e separadores |
| `--text` | `#f5f2f2` | Texto principal — branco |
| `--muted` | `#aea6a6` | Referências, metadados |
| `--accent1` | `#ffffff` | Destaque de texto (referências, rótulos, números) — branco |
| `--accent2` | `#d9d3d3` | Branco rebaixado — bordas de versículo |
| `--accent-alert` | `#ff5a4d` | Erro |
| `--accent-dim` | `#3d0d0a` | Fundos/bordas do acento vermelho |
| `--tag-bg` | `#2b1210` | Fundo do badge de série — sólido |
| `corDecorativa` → `--accent-decor` | `#e10600` | Vermelho, **só decorativo** (filete da seção). Não é cor de texto |

**Contraste** (calculado, WCAG): `--text` 16,6:1 sobre `--bg` e 13,9:1 sobre `--surface2`; `--muted` 7,7:1 e 6,5:1; `--accent1` 18,5:1 e 15,5:1; `--accent2` 12,5:1 e 10,5:1. O vermelho `#e10600` dá 3,7:1 e 3,1:1: serve só para filete e elemento decorativo, **não** para texto.

### Tipografia

| Função | Família | Pesos |
|---|---|---|
| Display (título, numeral das seções, callouts) | monoespaçada tipo Space Mono (a do telão parece uma mono geométrica; **confirmar a família**) | 400 e 700 |
| Corpo | `Inter` | 400–700 |
| Rótulos | `JetBrains Mono` | 400, 500 |

O texto corrido não usa mono: a mono vale para títulos e numerais, como no slide. Palavra-chave em negrito, como "**ouvir a Palavra**" no telão.

### Componentes e variantes específicas deste tema

Nenhum componente novo. A primeira mensagem usa `label_box` no header, `analogia` (o pintor e o quadro; o lutador e o ponto fraco), `lista` e `versiculo`.

### Decisões editoriais

- O vermelho (`--accent-decor`) nunca vira cor de texto (mesma regra do Estilo #6); o destaque de texto é branco.
- Textura de fundo: grão sutil no `body::before`, como o carvão texturizado do telão, em baixa opacidade para não competir com o texto.
- A pincelada rosa rasgada do telão pode virar divisor entre as seções, se o custo de implementação valer a pena. Não é obrigatória.

### Implementação

- Tema `estilo-8-venca-a-ansiedade`, `tema_override: "Estilo #8"`. Fonte display: **Space Mono** 700 (a família do telão não foi confirmada).
- O vermelho `#e10600` não passa como texto, e o app usa `--accent1` como cor de texto pequeno em dezenas de lugares. Por isso `cores.accent1` é branco e o vermelho vai em `Theme.corDecorativa` → `--accent-decor`, usado hoje só no filete da seção. Teste em `registry.test.ts` cobre os 4,5:1.
- Grão de fundo e pincelada como divisor: não implementados (opcionais no briefing).


---

## Tema: Estilo #9 — Como Discernir as Circunstâncias da Vida

**Origem:** pedido de Carlos para a mensagem da noite de 6 de dezembro de 2026 (*Como Discernir as Circunstâncias da Vida*): arte do telão em aquarela sobre fundo branco, com faixas coloridas (azul, vermelho, verde, rosa) e tipografia serifada.
**Estado: RASCUNHO.** Os hex são **estimados** a partir da descrição da arte, não amostrados. Pelo que aconteceu com o Estilo #8, a foto do telão pode não representar bem as cores: Carlos corrige no preview. Quando houver os hex reais, trocar só a tabela de paleta.
**Uso:** mensagem avulsa *Como Discernir as Circunstâncias da Vida* (`serie: "Avulsa"`, `tema_override: "Estilo #9"`). O JSON já usa `tema_override: "Estilo #9"`.

### Paleta

Tema **claro**: papel branco quente, texto em azul-petróleo quase preto. As quatro cores das faixas aparecem como acentos e correspondem às cinco circunstâncias (ver decisões editoriais).

| Variável | Valor | Origem / Uso |
|---|---|---|
| `--bg` | `#fbfaf7` | Fundo geral, branco quente (papel de aquarela) |
| `--surface` | `#ffffff` | Header, footer, cards |
| `--surface2` | `#f3f0ea` | Blocos de versículo, analogia, contraste |
| `--border` | `#e2ddd3` | Bordas e separadores |
| `--text` | `#1f2430` | Texto principal |
| `--muted` | `#5b6070` | Referências, metadados |
| `--accent1` | `#2a5f9e` | Azul — acento principal: numerais, filetes, botões, badge de série |
| `--accent-red` | `#b8322a` | Vermelho — rótulos e destaques secundários |
| `--accent-green` | `#3f7a4f` | Verde — destaques secundários |
| `--accent-pink` | `#b84a67` | Rosa — destaques secundários |
| `--accent-dim` | `#e8eef6` | Fundo suave do azul (callout, badge) |
| `--tag-bg` | `#e8eef6` | Fundo do badge de série |

**Contraste** (calculado, WCAG, sobre `--bg` / `--surface2`): `--text` 14,9:1 / 13,6:1; `--muted` 6,0:1 / 5,5:1; `--accent1` 6,2:1 / 5,7:1; `--accent-red` 5,7:1 / 5,2:1; `--accent-green` 4,9:1 / 4,5:1; `--accent-pink` 4,8:1 / 4,4:1. Todos passam em texto normal sobre `--bg`. Sobre `--surface2`, verde fica no limite (4,5) e rosa em 4,4: usar só em rótulos curtos e em negrito, nunca em texto corrido. Os tons "de aquarela" mais claros (azul `#4a86c5`, rosa `#e07a95`) **não** passam como texto (3,7:1 e 2,7:1): ficam restritos a filetes, faixas e fundos.

### Tipografia

| Função | Família | Pesos |
|---|---|---|
| Display (título, numeral das seções, callouts) | serifada, tipo `Playfair Display` (**confirmar a família do telão**) | 500, 700 |
| Corpo | `Inter` | 400–700 |
| Rótulos | `JetBrains Mono` | 400, 500 |

Texto corrido em sans (Inter); a serifada vale para títulos, numerais e callouts. Palavra-chave em negrito.

### Componentes e variantes específicas deste tema

Nenhum componente novo. A primeira mensagem usa `label_box` no header, `timeline`, `contraste`, `lista` e `pergunta`/`resposta`.

### Decisões editoriais

- **Faixa de cor por circunstância (opcional):** 1ª azul, 2ª vermelho, 3ª verde, 4ª rosa, 5ª volta ao azul. Só se as faixas do telão seguirem essa ordem (**confirmar**). Se não, usar só `--accent1`.
- Textura de aquarela: opcional, em baixa opacidade, apenas nas bordas do header e do footer, nunca atrás do texto.
- Não usar as cores das faixas como fundo de bloco de texto corrido.
- Variante escura fica como possibilidade futura; não está implementada.

### Implementação

- Tema `estilo-9-circunstancias-da-vida`, `tema_override: "Estilo #9"`. Display Playfair Display 700 (o 500 está carregado, mas `pesoDisplay` é 700).
- `--accent-red`, `--accent-green` e `--accent-pink` **não** existem no app (os slots de cor são fixos). `accent2` ficou com o vermelho; verde e rosa e a faixa por circunstância não foram implementados.
- Textura de aquarela não implementada. Hex ainda estimados: validar no preview.


---

## Tema: Série Religião Tóxica (Estilo #5 → #5b, paleta oficial vigente)

> **Nota histórica:** este tema teve duas versões. O Estilo #5 original foi criado editorialmente (sem referência visual) para a primeira mensagem da série. Na segunda mensagem, a arte oficial de palco chegou e **substituiu retroativamente** a paleta editorial. **O Estilo #5b é o tema vigente** — o #5 original é mantido abaixo apenas como registro histórico do princípio de "paleta provisória".

### 5b — Paleta oficial (vigente)

**Origem:** Arte oficial de palco — fundo preto com textura de ruído, verde-tóxico saturado como acento primário, magenta como secundário, tipografia condensada pesada tipo pôster/laboratório, elementos de biohazard (☣) e etiquetas de "antídoto".

| Variável | Valor | Uso |
|---|---|---|
| `--bg` | `#060806` | Fundo geral — preto esverdeado quase puro |
| `--surface` | `#0a0f0a` | Header, footer |
| `--surface2` | `#0f160f` | Cards, blocos de versículo, boxes de analogia |
| `--border` | `#1c2a1c` | Bordas e separadores |
| `--text` | `#e8f5ea` | Texto principal |
| `--muted` | `#566356` | Referências, labels |
| `--toxic` | `#39e87a` | Acento primário — verde-tóxico saturado |
| `--toxic-soft` | `#8ff5b4` | Acento suave — textos em destaque |
| `--toxic-dim` | `#0e2e18` | Bordas/fundos verde |
| `--toxic-glow` | `rgba(57,232,122,.08)` | Glow decorativo, fundo do badge de série |
| `--magenta` | `#e84fa8` | Acento secundário — contraste da arte oficial |
| `--magenta-dim` | `#2e0e22` | Bordas/fundos magenta |

### Tipografia (5b)

| Função | Família | Nota |
|---|---|---|
| Display | `Anton` | Peso único extra-bold, uppercase |
| Labels/metadados | `IBM Plex Mono` | Reforça estética "ficha técnica de laboratório" |
| Corpo | `IBM Plex Sans` | — |

### Componentes específicos do 5b

- **`.label-box`** — réplica de etiqueta "Antídoto / Princípio ativo: Graça". Mini ficha técnica no header, linhas `campo: valor` em monoespaçada.
  **Payload (variante `label_box`):** `{ "titulo": "string, ex: 'Antídoto'", "campos": [{ "campo": "Princípio ativo", "valor": "Graça" }, "..."] }`
- **Textura de ruído tingida** — variante do noise overlay (introduzido no Estilo #3) com `fill` na cor do acento primário (`%2339e87a`) em vez de neutro.
- **`.hazard-row`** — linha decorativa com símbolo ☣ ao lado do badge de série.

### 5 — Paleta editorial original (histórico, não usar em mensagens novas)

**Origem:** Escolha editorial pelo vocabulário clínico da mensagem ("doença dos gálatas", "sintomas", "antídoto") — sem referência visual disponível na época.

| Variável | Valor | Uso |
|---|---|---|
| `--bg` | `#07100e` | Fundo geral — preto esverdeado profundo |
| `--surface` | `#0d1815` | Header, footer |
| `--surface2` | `#12211d` | Cards, blocos de versículo, boxes de diagnóstico |
| `--border` | `#1e332d` | Bordas e separadores |
| `--text` | `#e8f0ed` | Texto principal |
| `--muted` | `#5c766e` | Referências, labels |
| `--teal` | `#2dd4a8` | Acento primário — graça, clareza, antídoto |
| `--teal-soft` | `#8fe8cf` | Acento suave |
| `--teal-dim` | `#0a2e24` | Bordas/fundos teal |
| `--teal-glow` | `rgba(45,212,168,.07)` | Fundo do box de antídoto, glow do header |
| `--red` | `#e8604a` | Acento de alerta — religião, sintomas, confronto |
| `--red-dim` | `#2e120c` | Bordas/fundos vermelho |

**Tipografia original:** Display `Source Serif 4` (400, 600, 700 + itálico), Corpo `IBM Plex Sans` (300–600).

**Regra de cor estrita:** teal nunca descreve o erro/religião; vermelho nunca descreve a graça. Separação categórica reforça o argumento teológico central.

### Componentes (ambas versões, 5 e 5b compartilham a estrutura)

- **`.diagnostico`** — box de sintomas, marcador `✕` vermelho, borda esquerda vermelha.
  **Payload (variante `diagnostico`):** `{ "label": "ex: '⚠ Sintomas da Doença dos Gálatas'", "itens": ["string", "string", "..."] }`
- **`.antidoto`** — par direto do `.diagnostico`, em teal/verde, sem lista, para o "tratamento".
  **Payload (variante `antidoto`):** `{ "label": "ex: '✓ O tratamento'", "texto": "string" }`
- **`.versus`** — comparação de duas colunas (ex: "A Religião Ensina" vs "O Evangelho Ensina"), cada lado com cor e borda superior própria. Usar apenas quando a mensagem apresenta uma dicotomia explícita e citável — não para qualquer contraste genérico.
  **Payload (variante `versus`):** `{ "lado_a": { "label": "string", "citacao": "string" }, "lado_b": { "label": "string", "citacao": "string" } }` — `lado_a` sempre o polo negativo/confrontado (cor de alerta do tema), `lado_b` sempre o polo positivo/afirmado (cor de acento primário do tema).
- **`.contraste`** — variação de `.versus`, mesma estrutura visual (duas colunas, borda superior colorida por lado), mas para contrastar **duas figuras/entidades bíblicas** (ex: Agar vs. Sara), não duas frases citáveis. Cada lado tem um `label` (o nome da figura) e um `titulo` (o que ela representa na mensagem), além do texto explicativo — um campo a mais que `.versus`, que só tem `label` + `citacao`. Identificado na calibração de "A Religião Te Confundiu" (Religião Tóxica cap. 3): `lado_a` (Agar) em magenta/alerta, `lado_b` (Sara) em verde-tóxico/primário — mesma semântica de cor já estabelecida na série, reafirmando que o vocabulário cromático (alerta vs. afirmação) se aplica além de citações, também a personagens.
  **Payload (variante `contraste`):** `{ "lado_a": { "label": "string — nome da figura", "titulo": "string — o que ela representa", "texto": "string" }, "lado_b": { "label": "string", "titulo": "string", "texto": "string" } }` — mesma convenção de `lado_a`/`lado_b` do `.versus` (negativo/confrontado vs. positivo/afirmado).
- **Navegação interna (índice + FAB)** — igual às demais, cores usando o acento primário vigente do tema (`--toxic`/`--toxic-dim` no 5b).

### Decisões editoriais

- **Paleta editorial é sempre provisória** quando não há referência visual — deve ser tratada como candidata a substituição, não como definitiva.
- **Herança retroativa:** se a arte oficial aparecer depois — mesmo em capítulo posterior —, o tema da série inteira é atualizado, não apenas a mensagem que trouxe a referência.
- Reaproveitamento de tema: mensagem de série já estabelecida reutiliza o tema da série; série nova sem referência gera tema próprio (não herda de outra série, mesmo que do mesmo pregador).

---

## Componentes universais (todo tema deve suportar)

Independente do tema ativo, toda pregação renderizada precisa destes elementos, com cores resolvidas pelas variáveis do tema em uso:

| Componente | Descrição |
|---|---|
| Header | Título, pregador, badge de série (se houver) |
| Banner intro | Frase-síntese em destaque, borda lateral colorida |
| Mapa de pontos | Grid com princípios/blocos numerados, antes do conteúdo detalhado |
| Seções numeradas | Número decorativo, título, barra colorida, texto. Cada seção pode carregar um `sec_eyebrow` (rótulo semântico curto acima do título — ex: "Fundação", "Subtema 1", "Conclusão") e uma lista de `referencias` bíblicas tocadas naquela seção, exibida junto ao título. |
| Blocos de versículo | Texto bíblico completo, itálico, referência alinhada à direita |
| Callouts | Citações-chave, destacadas à direita com borda colorida |
| Palavras-chave | Duas classes de destaque (`.k1`/`.k2`) |
| Separadores | Linhas horizontais entre seções |
| Resumo final | Lista compacta com pontos e versículos-âncora |
| Footer | Pregador, data, indicação de uso |
| Aviso de próxima série (`banner_intro.aviso_proxima_serie`, opcional) | Anúncio de encerramento de culto sobre a série seguinte — não é conteúdo teológico da mensagem, renderiza como caixa isolada ao final da leitura (depois de resumo/merch/célula) |
| Anotações (`.annotation`, se fornecidas) | Caixa inline discreta — fundo levemente diferenciado, borda esquerda tracejada em `--accent2` (ou equivalente do tema), ícone ✎ ou prefixo "Nota:", nome em `font-weight: 600`, texto em itálico, ~14px |

### `componente_tema` universal: `analogia`

Diferente dos componentes exclusivos de tema (documentados junto de cada estilo), `analogia` está disponível em **qualquer tema**, pois cobre um recurso comum a praticamente todo pregador: uma ilustração ou parábola isolada (analogia do cotidiano, objeto, situação) usada para explicar um ponto teológico, seguida de uma frase de conclusão que amarra a ilustração ao ponto. Identificado na primeira calibração com material real (três ocorrências na pregação *A Graça Não É o Que Você Pensa*: "O Celular e a Barata", "O Copo de Água Suja", "O Vídeo Cassete e o Streaming").

Estrutura visual: label superior (título curto da ilustração), um ou mais parágrafos de corpo, e uma frase de conclusão com tratamento tipográfico distinto (peso maior ou cor de acento) — a "virada" que conecta a ilustração ao ponto teológico.

**Payload (`componente_tema`, variante `analogia`):** `{ "label": "string curta, ex: 'Ilustração — O Copo de Água Suja'", "corpo": ["string", "string, se houver mais de um parágrafo"], "conclusao": "string — a frase que conecta a ilustração ao ponto teológico" }`

Cores/bordas seguem o mesmo padrão do `.analogia`/`.diagnostico` de cada tema (fundo `surface2`, borda esquerda discreta na cor `muted` ou acento secundário do tema, conforme a paleta ativa) — cada tema decide a variante visual exata, o payload é o mesmo em todos.

> **Confirmado na segunda calibração:** o mesmo componente aparece no tema Igrejar sob o nome de classe `.ilustracao` (label + parágrafos + `.punchline`) — estrutura de dado idêntica, apenas o nome da classe CSS muda por tema. O payload do JSON é o mesmo em qualquer tema.

> **Decisão de produto (2026-08-16, junto com a Leitura Contínua):** toda `analogia` nasce **fechada** — o `label` funciona como botão de expandir/colapsar (`aria-expanded`, caret `▸`/`▾`). Sem campo novo no payload, só a exibição inicial muda. Reduz o scroll pra quem já conhece a ilustração ou está revisando.

### `componente_tema` universal: `banho_list` (lista numerada decorativa)

Identificado na segunda calibração (Estilo #4, Igrejar — "A Parábola do Banho", 10 itens). Diferente de `.blist` (lista com marcador `—`, sem numeração) e diferente de `poeiras_grid` (cards em grid, cada um com nome próprio e descrição separada), este é uma **lista numerada corrida**, sem título individual por item — apenas um número decorativo grande (estilo tipográfico do tema, ex: `01, 02...`) e o texto do item. Usar quando a fonte apresenta uma sequência numerada de afirmações/desculpas/passos que não têm nome próprio nem card individual — apenas ordem.

**Payload (`componente_tema`, variante `banho_list`):** `{ "itens": ["string", "string", "..."] }`

### `componente_tema` universal: `duplice_grid` (grid de dois desdobramentos)

Identificado na calibração de "A Lei É Boa, Mas o Problema Não É Ela" (Religião Tóxica, episódio extra) — grid de exatamente dois cards lado a lado, cada um com número decorativo, nome curto e texto explicativo. Diferente de `versus`/`contraste` (que são dois polos opostos/confrontados, `lado_a` vs. `lado_b` com rótulo fixo negativo/positivo) e diferente de `poeiras_grid` (que aceita N itens, não só dois): `duplice_grid` é usado quando um ponto teológico se desdobra em exatamente dois caminhos/consequências possíveis, sem relação de oposição entre eles (ex: "Frustração" e "Hipocrisia" — dois efeitos possíveis da mesma causa, não um confronto).

**Payload (`componente_tema`, variante `duplice_grid`):** `{ "itens": [{ "num": "01", "nome": "string curta", "texto": "string" }, { "num": "02", "nome": "string curta", "texto": "string" }] }`

### `componente_tema` universal: `humor`

Identificado na calibração com pregação de convidado (Pastor Naor Pedroza, "De Volta ao Pai"). Bloco discreto para um momento de humor/piada do pregador durante a mensagem — diferente de `analogia` (ilustração séria que sustenta um ponto teológico) e de `callout` (citação de peso). Estruturalmente mais simples: só texto, sem label nem conclusão separada. Visualmente marcado com um emoji (ex: 😄) e tratamento levemente distinto (borda tracejada) para sinalizar tom leve sem competir com o conteúdo principal.

**Payload (`componente_tema`, variante `humor`):** `{ "texto": "string — o momento de humor, já editorializado em prosa corrida" }`

### `componente_tema` universal: `timeline` (sequência de etapas)

Chegou no PR #64 (2026-09-26), junto com `resumo_lider`, já com renderer (`ComponenteTemaRenderer.tsx`, `Timeline`). Sequência vertical de etapas ou momentos (ex: passos de um processo, fases de uma história bíblica), cada um com um marcador curto, título e descrição. Diferente de `banho_list` (lista numerada sem título por item) e de `duplice_grid` (exatamente dois cards lado a lado).

**Payload (`componente_tema`, variante `timeline`):** `{ "itens": [{ "icon": "string curta exibida como marcador, ex: '1' ou um emoji", "titulo": "string", "desc": "string, aceita **negrito**" }, "..."] }`

### `componente_tema` universal: `merch_section` (menções e indicações)

Identificado na mesma calibração — seção de fechamento inteira (não um bloco dentro de uma seção de conteúdo, mas uma seção própria no fim do documento) para recomendações práticas que o pregador faz à audiência: livros, redes sociais, produtos, ferramentas. Comum em pregações de convidado/conferência, onde o pregador tem canais próprios a divulgar; menos comum em pregações regulares da série da casa. Cada item tem um ícone, um título curto e uma descrição.

**Payload (`componente_tema`, variante `merch_section`):** `{ "titulo": "string, ex: 'Menções e Indicações do Pastor'", "itens": [{ "icone": "emoji, ex: '📖'", "titulo": "string curta", "descricao": "string" }, "..."] }`

Diferente dos demais `componente_tema`, este não aparece dentro de `secoes[].corpo[]` — é anexado ao final do documento, após `resumo_final`, quando presente. Ver nota no schema de `geracao-pregacao.md`.

### Navegação interna — Leitura Contínua (especificação universal)

Aplicável a qualquer pregação com 4+ pontos, independente do tema. Substituiu em
2026-08-16 a especificação anterior de "índice + FAB" (mock 1A, "Leitura
Contínua") — a tela de Leitura só tem esse layout, não convive com uma versão
alternativa.

1. **Índice clicável (grid)** — mantido do layout anterior, entre o header e as
   seções: cada card aponta para o `id` da seção. Continua útil como visão
   geral/pulo direto, complementar à trilha sticky abaixo.
2. **Header sticky** — fixo no topo (`position: sticky`), com botão voltar,
   título/badge, e um botão "Aa" que cicla o tamanho de fonte do corpo de
   leitura (efêmero, sem persistência).
3. **Trilha de chips** — abaixo do header, um chip por item de `mapa_pontos[]`
   (mais um chip extra para o resumo final, quando existir), scroll horizontal.
   Chip de ponto `pendente` renderiza esmaecido/não-clicável, igual ao card do
   índice grid.
4. **Barra de progresso fina** — abaixo da trilha, preenche conforme a posição
   de scroll avança. 100% estado de UI client-side (nunca vai para o schema de
   conteúdo).
5. **Detecção de seção ativa** — um único `IntersectionObserver` com múltiplos
   degraus de `threshold` observa todas as seções; a cada callback, a seção
   com maior `intersectionRatio` entre as que estão intersectando vira a
   "ativa" — usada tanto para destacar o chip quanto para calcular o alvo do
   nav inferior. Substitui o mecanismo antigo de FAB (`rootMargin` fixo
   pensado só pra saber se o índice saiu da tela, não pra comparar múltiplas
   seções entre si).
6. **Nav inferior fixo** — barra fixa acima da tab bar do app (`AppShell`),
   com botões anterior/próximo e o título do próximo tópico. Nunca aponta
   para um `mapa_pontos` `pendente` (calculado só sobre seções reais + o
   resumo final, quando existir).

Em toda a navegação: **nunca** confiar em `href="#id"` puro — falha em alguns
WebViews (apps mobile, preview de artifact). Interceptar o clique e usar
`scrollIntoView({ behavior: 'smooth', block: 'start' })`.

Na plataforma, esta navegação não é reproduzida por HTML gerado — é
**componente único da aplicação** (`src/screens/pregacoes/Reading.tsx` +
`useLeituraNav.ts`), implementado e corrigido uma vez.

