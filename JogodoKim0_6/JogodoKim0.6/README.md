# O Jogo do Kim — versão 0.6 (criança + adulto)

Jogo de observação e memória em HTML, CSS e JavaScript puros, sem framework e sem etapa de build.
As duas identidades visuais — **Criança** (mundo encantado) e **Adulto** (treinamento militar noturno) — vivem na mesma aplicação e compartilham o mesmo motor de jogo.

## Como executar

1. Descompacte a pasta.
2. Abra `index.html` no navegador (duplo clique). Funciona direto do disco, sem servidor.
3. Para publicar, envie a pasta inteira para qualquer hospedagem estática.

As fontes (Baloo 2, Nunito, Roboto Slab, Inter) vêm do Google Fonts. Sem internet, o navegador usa as fontes de reserva e tudo continua funcionando.

## Estrutura

```
index.html            estrutura da página (igual para os dois temas)
css/
  icons.css           ícones do interruptor (bebê e capacete)
  base.css            layout e comportamento dos componentes (compartilhado)
  kid.css             identidade infantil  → :root[data-theme="kid"]
  adult.css           identidade adulta    → :root[data-theme="adult"]
js/
  config.js           REGRAS, TEXTOS, CORES, CAIXAS e LAYOUT
  objects.js          biblioteca de objetos (nome, imagem, sinônimos)
  engine.js           motor: sorteio, posições, cronômetro, correção, recordes
  art-kid.js          ilustrações infantis em SVG (pirulitos, arbustos, unicórnio…)
  art-adult.js        madeira, papel e árvores do tema adulto
  app.js              telas, interruptor e fluxo da rodada
assets/               imagens (caixas, objetos, floresta, lua, névoa, militar)
```

Ordem de carregamento dos scripts: `config → objects → engine → art-kid → art-adult → app`.
São scripts comuns (não módulos), por isso o jogo abre direto do disco.

## Como a arquitetura funciona

- **Mecânica separada da aparência.** `engine.js` não conhece cores nem temas visuais. Ele sorteia os objetos, calcula as posições, conta o tempo, corrige as respostas e guarda os recordes.
- **Tema = atributo no `<html>`.** `data-theme="kid"` ou `"adult"`. `base.css` define a estrutura; cada tema define as mesmas variáveis (`--bg`, `--ink`, `--font-display`…) e a aparência dos componentes. Trocar de tema não reconstrói a mecânica: só textos, cenário e classes.
- **Textos por tema** em `CONFIG.themes` (`config.js`). O `app.js` lê tudo de lá.
- **Recordes** no `localStorage`, chave `oJogoDoKim:v1`, com a chave interna `tema:modalidade:dificuldade` (ex.: `kid:normal:facil`). Trocar de tema nunca apaga nem mistura recordes.
- **Um único cronômetro por rodada** (`engine.js`). Sair da rodada, jogar de novo ou trocar de tela cancela cronômetros e atrasos pendentes.
- **Troca de tema só na tela inicial**, onde fica o interruptor; uma rodada nunca muda no meio.

## Onde alterar cada coisa

| Quero mudar… | Onde |
|---|---|
| Quantidade de objetos e tempos | `js/config.js` → `CONFIG.modalities` |
| Textos, nomes das dificuldades, frases do unicórnio | `js/config.js` → `CONFIG.themes.kid` / `.adult` |
| Cor do contorno de cada dificuldade | `js/config.js` → `CONFIG.levelColors` |
| Tema que abre primeiro | `js/config.js` → `CONFIG.defaultTheme` (e `rememberTheme`) |
| Contagem "3, 2, 1" antes da rodada | `js/config.js` → `CONFIG.prepSeconds` |
| Objetos, sinônimos aceitos | `js/objects.js` (+ imagem em `assets/objetos/`) |
| Tamanho e espalhamento dos objetos | `js/config.js` → `CONFIG.layout` |
| Imagem da caixa / área onde os objetos aparecem | `js/config.js` → `CONFIG.boxes` (`floor` em pixels da imagem) |
| Cores, fontes, efeitos do tema infantil | `css/kid.css` |
| Cores, fontes, efeitos do tema adulto | `css/adult.css` |
| Layout igual nos dois temas | `css/base.css` |

## Regras do jogo (não alterar sem querer mudar o jogo)

| Modalidade | Nível | Objetos | Tempo |
|---|---|---:|---:|
| Desafio normal / Treinamento normal | Fácil | 5 | 10 s |
| | Médio | 10 | 12 s |
| | Difícil | 12 | 6 s |
| | Agora danou-se / Puta merda... | 15 | 3 s |
| Depois do lanchinho / Pós treino | Fácil | 15 | 60 s |
| | Médio | 20 | 60 s |
| | Difícil | 25 | 60 s |
| | Papai do céu, que difícil! / Agora fudeu | 25 | 30 s |

Cada objeto lembrado vale 1 ponto; repetir não soma; erro não pontua; a pontuação máxima é a quantidade de objetos. Quantidade e tempo **não** aparecem nos cartões de dificuldade.

## Correção das respostas

Separa por vírgula, ponto e vírgula ou quebra de linha. Ignora maiúsculas, acentos, pontuação, espaços extras e artigos no começo ("a maçã" = "maçã"). Aceita plural simples e os sinônimos definidos em `objects.js`. Aceita uma letra errada só em nomes longos e sem ambiguidade. Variações diferentes não são equivalentes (caneta azul ≠ caneta vermelha).

## Substituir ilustrações no futuro

- **Unicórnio:** é o GIF animado `assets/unicornio.gif` (caminho em `CONFIG.paths.unicorn`); com "reduzir movimento" ligado usa `assets/unicornio-estatico.webp` (primeiro quadro). Para trocar, substitua os arquivos (fundo transparente). O unicórnio desenhado em código continua disponível em `unicornDrawnSVG()` (`js/art-kid.js`).
- **Pirulitos, arbustos, flores, nuvens, sol:** funções de `js/art-kid.js`; o arranjo do cenário fica em `buildKidScene()`.
- **Madeira das placas:** `applyAdultTextures()` em `js/art-adult.js` — troque `--wood-1…4` por `url(assets/…)`.
- **Caixas:** substitua `assets/caixa-adulto.webp` / `assets/caixa-crianca.webp` e ajuste `floor` em `CONFIG.boxes`.
- **Militar, floresta, lua, névoa:** `assets/militar.webp` e `assets/cenario/`.
- **Ícones do interruptor:** `css/icons.css`.

## Como incluir um terceiro tema

1. Copie um bloco de `CONFIG.themes` e `CONFIG.levelColors` em `config.js`.
2. Crie `css/<tema>.css` com `:root[data-theme="<tema>"] { … }` definindo as mesmas variáveis.
3. Escreva uma função de cenário (como `buildKidScene`) e chame-a em `applyTheme()` (`app.js`).
4. Inclua o CSS no `index.html` e ajuste o interruptor.

## Acessibilidade e desempenho

- Interruptor é um único `role="switch"`, operável por teclado (setas) e por toque; clicar no lado esquerdo escolhe Criança, no direito Adulto.
- Abas e dificuldades navegáveis por setas; foco visível; anúncios para leitores de tela (`aria-live`).
- `prefers-reduced-motion` desliga animações e transições.
- Ilustrações infantis são SVG gerados no carregamento (sem imagens extras). Animações usam `transform` e `opacity`.
- Em telas em pé a caixa (paisagem) gira 90° para ocupar a altura toda; os objetos giram de volta para ficarem de pé.

## Observação sobre os temas

- A versão infantil abre sempre primeiro (`CONFIG.rememberTheme = false`). Para lembrar a última escolha, mude para `true`.
- No tema infantil os objetos de uso adulto (ex.: lata de cerveja) ficam fora do sorteio.
- A caixa e a biblioteca de objetos vêm dos arquivos enviados; o resto do cenário infantil é desenhado em código.
