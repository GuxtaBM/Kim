/* ==========================================================================
   O JOGO DO KIM — CONFIGURAÇÃO
   --------------------------------------------------------------------------
   É aqui que ficam as coisas que você provavelmente vai querer mudar:
     • REGRAS ........ quantidade de objetos e tempo de cada dificuldade
     • TEXTOS ........ tudo o que aparece na tela, por tema (criança / adulto)
     • CORES ......... contorno de cada dificuldade
     • CAIXAS ........ imagem e área útil (onde os objetos podem aparecer)
     • LAYOUT ........ tamanho e espalhamento dos objetos dentro da caixa

   Nada neste arquivo mexe na lógica do jogo (veja engine.js) nem na aparência
   (veja css/). Para criar um novo tema, copie um bloco de CONFIG.themes.
   ========================================================================== */
'use strict';

const CONFIG = {
  storageKey: 'oJogoDoKim:v1',

  /* Tema com que o site abre. A versão infantil é a experiência principal.
     rememberTheme: false → sempre abre em `defaultTheme`.
     (Modalidade e dificuldade escolhidas continuam sendo lembradas.) */
  defaultTheme: 'kid',
  rememberTheme: false,

  /* Contagem "3, 2, 1" antes dos objetos aparecerem (0 desliga). */
  prepSeconds: 3,

  /* Tolerância a erro de digitação: aceita 1 letra errada em nomes com pelo menos
     este tamanho (ex.: "calculdora"). 0 desliga. Nomes curtos nunca são "adivinhados". */
  fuzzyMinLength: 7,

  /* Pausa entre os objetos sumirem e a tela de resposta (ms). */
  afterTimeUpMs: 1100,

  /* ---- Imagens ---- */
  paths: {
    objects: 'assets/objetos/',      // <id do objeto>.webp
    militar: 'assets/militar.webp',  // ilustração da seção "Sobre o jogo" (adulto)
    unicorn: 'assets/unicornio.gif',  // unicórnio animado ("Sobre o jogo" e resultado, tema infantil)
    unicornStill: 'assets/unicornio-estatico.webp', // 1º quadro, usado com "reduzir movimento"
    // As árvores de pirulito, os arbustos e as flores são desenhados em SVG por js/art-kid.js.
  },

  /* ---- Caixas ----
     `size`  = tamanho em pixels da imagem; `floor` = retângulo do chão da caixa
     (onde os objetos podem aparecer), em pixels da imagem original.
     Ao trocar a imagem da caixa, ajuste esses números. */
  boxes: {
    adult: { img: 'assets/caixa-adulto.webp',  size: [1672, 941], floor: { x: 262, y: 222, w: 1165, h: 528 } },
    kid:   { img: 'assets/caixa-crianca.webp', size: [1672, 941], floor: { x: 395, y: 226, w: 890,  h: 512 } },
  },

  /* ---- Distribuição dos objetos dentro da caixa ---- */
  layout: {
    fill: 0.46,          // quanto do chão os objetos ocupam (0 a 1)
    maxSize: 0.26,       // tamanho máximo de um objeto (fração da largura do chão)
    sizeJitter: [0.9, 1.12],
    maxRotation: 35,     // graus, para os dois lados
    tries: 160,          // posições sorteadas por objeto; vale a mais afastada dos outros
    spacing: 0.9,        // 1 = os objetos podem se tocar; menor = mais espaçados
  },

  /* ==========================================================================
     REGRAS DO JOGO — NÃO ALTERAR SEM QUERER MUDAR O JOGO
     objects = quantidade de objetos; seconds = tempo de observação.
     A pontuação máxima de cada rodada é igual à quantidade de objetos.
     (Os ids "extremo" e "ultimo" são o 4º nível de cada modalidade.)
     ========================================================================== */
  modalities: {
    normal: {
      levels: [
        { id: 'facil',   objects: 5,  seconds: 10 },
        { id: 'medio',   objects: 10, seconds: 12 },
        { id: 'dificil', objects: 12, seconds: 6 },
        { id: 'extremo', objects: 15, seconds: 3 },
      ],
    },
    pos: {
      levels: [
        { id: 'facil',   objects: 15, seconds: 60 },
        { id: 'medio',   objects: 20, seconds: 60 },
        { id: 'dificil', objects: 25, seconds: 60 },
        { id: 'ultimo',  objects: 25, seconds: 30 },
      ],
    },
  },

  /* ---- Cor do contorno de cada dificuldade (um conjunto por tema) ----
     "ultimo" vale para o 4º nível das duas modalidades.
     glow = cor do brilho quando difere do contorno; halo: true = fio claro por fora,
     para o vermelho quase preto não sumir no fundo escuro. */
  levelColors: {
    adult: {
      facil:   { color: '#4fd16a' },
      medio:   { color: '#ffd23f' },
      dificil: { color: '#ff0000' },
      ultimo:  { color: '#4a0a0e', glow: '#ff2a2a', halo: true },
    },
    kid: {
      facil:   { color: '#2fb552' },
      medio:   { color: '#f5b800' },
      dificil: { color: '#ff0000' },
      ultimo:  { color: '#4a0a0e', glow: '#ff2a2a' },
    },
  },

  /* ==========================================================================
     TEXTOS E APARÊNCIA POR TEMA
     ========================================================================== */
  themes: {
    /* -------------------------------- ADULTO -------------------------------- */
    adult: {
      label: 'Adulto',
      toggleTo: 'criança',
      themeColor: '#080b09',
      title: 'Jogo do Kim',
      tagline: 'Treinamento de observação e memória',
      tabs: { normal: 'Treinamento normal', pos: 'Pós treino' },
      tabsLabel: 'Modalidade',
      pickerCaption: 'Escolha seu nível de dificuldade',
      levelNames: {
        normal: { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil', extremo: 'Puta merda...' },
        pos:    { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil', ultimo: 'Agora fudeu' },
      },
      posBanner: 'Pós treino · treinamento avançado',
      start: 'Começar',
      aboutTitle: 'Sobre o jogo',
      about: [
        'O Jogo do Kim é um clássico do treinamento militar de observação e memória. Você tem poucos segundos para gravar objetos espalhados sobre a mesa; depois tudo é coberto e a missão é lembrar o que viu, em silêncio, sem pistas e sem anotações.',
      ],
      pillars: ['Observe', 'Memorize', 'Identifique'],
      aboutClosing: 'Cada detalhe conta, como numa patrulha noturna: um ramo fora do lugar, um brilho de metal, uma sombra a mais.',
      footer: 'Um exercício de memória visual e atenção, feito para se divertir.',
      roundPrep: 'Prepare-se',
      roundGo: 'Memorize',
      timeUp: 'Tempo esgotado! Hora de responder',
      leave: '← Sair',
      answerKicker: 'Formulário de identificação',
      answerTitle: 'Quais objetos você lembra?',
      answerLead: (n) => `Havia ${n} objetos na caixa.`,
      answerHint: 'Um por linha ou separados por vírgula. Enter pula de linha; Ctrl+Enter confere. O botão abaixo também confere.',
      answerPlaceholder: 'Um por linha, ou separados por vírgula',
      check: 'Conferir respostas',
      resultKicker: 'Relatório de desempenho do treinamento',
      resultTitle: 'Resultado',
      scoreLabel: 'Pontuação',
      scoreMaxLabel: (max) => `Máxima da rodada: ${max}`,
      hits: 'Acertos', missed: 'Esquecidos', wrong: 'Respostas incorretas',
      noneHits: 'Nenhum acerto desta vez', noneMissed: 'Você lembrou de todos!', noneWrong: 'Nenhuma resposta incorreta',
      newRecord: 'Novo recorde!',
      recordTitle: 'Recorde pessoal',
      again: 'Jogar novamente', back: 'Voltar à seleção',
      recordLabel: 'Recorde',
      verdicts: null,
    },

    /* -------------------------------- CRIANÇA ------------------------------- */
    kid: {
      label: 'Criança',
      toggleTo: 'adulto',
      themeColor: '#bfe3ff',
      title: 'O jogo do Kim',
      tagline: 'Treino de memória visual e atenção',
      tabs: { normal: 'Desafio normal', pos: 'Depois do lanchinho' },
      tabsLabel: 'Modalidade',
      pickerCaption: 'Escolha o seu desafio',
      levelNames: {
        normal: { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil', extremo: 'Agora danou-se' },
        pos:    { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil', ultimo: 'Papai do céu, que difícil!' },
      },
      posBanner: '',
      start: 'Começar',
      aboutTitle: 'Sobre o jogo',
      about: [
        'O Jogo do Kim é um jogo divertido de observação e memória! Você precisa prestar bastante atenção nos objetos que aparecem na tela e lembrar deles para encontrá-los novamente!',
        'É uma brincadeira para exercitar a memória visual e a atenção.',
      ],
      pillars: ['Observe', 'Memorize', 'Encontre'],
      aboutClosing: '',
      footer: 'Uma brincadeira de memória e atenção para jogar com calma.',
      roundPrep: 'Prepare-se',
      roundGo: 'Olhe bem',
      timeUp: 'Acabou o tempo! Hora de responder',
      leave: '← Sair',
      answerKicker: '',
      answerTitle: 'Quais objetos você lembra?',
      answerLead: (n) => `Tinha ${n} objetos na caixa.`,
      answerHint: 'Escreva um por linha ou separe com vírgula. Enter pula de linha; Ctrl+Enter confere. O botão também confere.',
      answerPlaceholder: 'Um por linha, ou separados por vírgula',
      check: 'Conferir respostas',
      resultKicker: '',
      resultTitle: 'Resultado',
      scoreLabel: 'Pontos',
      scoreMaxLabel: (max) => `Máximo desta rodada: ${max}`,
      hits: 'Acertos', missed: 'Esquecidos', wrong: 'Respostas incorretas',
      noneHits: 'Nenhum acerto desta vez', noneMissed: 'Você lembrou de todos!', noneWrong: 'Nenhuma resposta incorreta',
      newRecord: 'Novo recorde!',
      recordTitle: 'Recorde pessoal',
      again: 'Jogar novamente', back: 'Voltar à seleção',
      recordLabel: 'Recorde',
      /* Frases do unicórnio depois da rodada (por fração de acertos). Escolhida a primeira com `min` <= fração. */
      verdicts: [
        { min: 1,   text: 'Uau! Memória de super-herói!' },
        { min: 0.7, text: 'Muito bem! Quase todos!' },
        { min: 0.4, text: 'Bom trabalho! Vamos de novo?' },
        { min: 0,   text: 'Boa tentativa! Na próxima vai melhor!' },
      ],
    },
  },
};
