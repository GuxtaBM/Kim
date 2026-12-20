/* ==========================================================================
   O JOGO DO KIM — ARTE DO TEMA INFANTIL (tudo desenhado em código, em SVG)
   --------------------------------------------------------------------------
   Nada aqui usa imagens prontas. Cada função devolve um texto SVG.

     lollipopSVG() ... árvore de pirulito (vários formatos e cores)
     bushSVG() ....... arbusto de algodão-doce
     flowerSVG() ..... florzinha
     cloudSVG() ...... nuvem fofa
     sunSVG() ........ sol delicado
     hillSVG() ....... colinas (camadas de profundidade)
     sparkleSVG() .... estrelinha mágica
     unicornSVG() .... o unicórnio (personagem)
     iconSVG() ....... ícones do "Observe · Memorize · Encontre"

   buildKidScene() monta o cenário do topo da página.

   ONDE SUBSTITUIR POR ILUSTRAÇÕES PRONTAS: troque o arquivo assets/unicornio.gif
   (ou o conteúdo de unicornSVG()) e, para o
   cenário, o desenho de lollipopSVG() / bushSVG().
   ========================================================================== */
'use strict';

const ART = (() => {
  let uid = 0;
  const nextId = (p) => `${p}${++uid}`;

  /** Gerador pseudoaleatório com semente: o cenário é sempre igual entre cargas. */
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ------------------------------ PIRULITOS ------------------------------ */
  const CANDY = {
    pink:   { a: '#ff5fa8', b: '#ffe3f0', d: '#c93d82' },
    lilac:  { a: '#a77bff', b: '#efe4ff', d: '#7a52d6' },
    mint:   { a: '#33c897', b: '#e2fff3', d: '#1f9f74' },
    orange: { a: '#ff9a3c', b: '#fff0d6', d: '#d9701a' },
    blue:   { a: '#4aa8ff', b: '#e3f2ff', d: '#2a7ad2' },
    red:    { a: '#ff4d6d', b: '#fff0f3', d: '#cc2a4c' },
    yellow: { a: '#ffc21f', b: '#fff8d6', d: '#d79a00' },
  };

  const HEADS = {
    round: { clip: '<circle cx="60" cy="60" r="50"/>',            bottom: 110, cx: 60, cy: 60 },
    tall:  { clip: '<ellipse cx="60" cy="64" rx="40" ry="56"/>',  bottom: 120, cx: 60, cy: 64 },
    wide:  { clip: '<ellipse cx="60" cy="56" rx="56" ry="42"/>',  bottom: 98,  cx: 60, cy: 56 },
    heart: { clip: '<path d="M60 112C8 74 0 32 30 15c15-8 29 1 30 14 1-13 15-22 30-14 30 17 22 59-30 97z"/>', bottom: 112, cx: 60, cy: 54 },
  };

  /** Pirulito: cabeça em espiral + palito listrado. viewBox 120 × 300. */
  function lollipopSVG(color = 'pink', shape = 'round', turn = 1) {
    const c = CANDY[color], h = HEADS[shape];
    const id = nextId('lp');
    // espiral de Arquimedes saindo do centro da cabeça
    const pitch = 19, k = pitch / (2 * Math.PI);
    let d = '';
    for (let t = 0.2; t < 64 / k; t += 0.22) {
      const r = k * t;
      const x = h.cx + Math.cos(t * turn) * r, y = h.cy + Math.sin(t * turn) * r;
      d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return `<svg class="lp" viewBox="0 0 120 300" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="${id}c">${h.clip}</clipPath>
        <radialGradient id="${id}g" cx=".34" cy=".3" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${c.d}" stop-opacity=".38"/></radialGradient>
        <pattern id="${id}p" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="7" height="14" fill="#fff"/><rect x="7" width="7" height="14" fill="${c.a}"/></pattern>
        <linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
      </defs>
      <rect x="55" y="${h.bottom - 10}" width="10" height="${300 - h.bottom + 10}" rx="5" fill="url(#${id}p)"/>
      <rect x="55" y="${h.bottom - 10}" width="10" height="${300 - h.bottom + 10}" rx="5" fill="url(#${id}s)"/>
      <g clip-path="url(#${id}c)">
        <rect width="120" height="130" fill="${c.b}"/>
        <path d="${d}" fill="none" stroke="${c.a}" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/>
        <rect width="120" height="130" fill="url(#${id}g)"/>
      </g>
      <g fill="none"><g stroke="${c.d}" stroke-opacity=".55" stroke-width="2.4" clip-path="none">${h.clip.replace('/>', ' fill="none"/>')}</g></g>
      <ellipse cx="${h.cx - 20}" cy="${h.cy - 26}" rx="13" ry="6.5" transform="rotate(-38 ${h.cx - 20} ${h.cy - 26})" fill="#fff" opacity=".8"/>
      <circle cx="${h.cx - 33}" cy="${h.cy - 9}" r="3" fill="#fff" opacity=".8"/>
    </svg>`;
  }

  /* ------------------------------ ARBUSTOS ------------------------------- */
  const PUFF = [
    ['#ff9fcb', '#ffc8e1', '#ff7db8'],   // algodão-doce rosa
    ['#b9a4ff', '#d8ccff', '#9a83f0'],   // lilás
    ['#8fd8ff', '#c5ebff', '#6cbff0'],   // azul-bebê
    ['#8ff0c8', '#c3f9e3', '#63d8ab'],   // menta
  ];

  /** Arbusto de algodão-doce: vários "bolinhos" sobrepostos. viewBox 240 × 120. */
  function bushSVG(seed = 1, palette = 0) {
    const r = rng(seed * 977 + 13);
    const [mid, light, dark] = PUFF[palette % PUFF.length];
    const blobs = [];
    const n = 7 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const x = 28 + t * 184 + (r() - .5) * 14;
      const hump = Math.sin(t * Math.PI);                    // meio mais alto
      const rad = 24 + hump * 20 + r() * 8;
      const y = 120 - rad * .85 - hump * 10;
      blobs.push({ x, y, rad });
    }
    const body = blobs.map((b) => `<circle cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" r="${b.rad.toFixed(1)}"/>`).join('');
    const hi = blobs.map((b) => `<ellipse cx="${(b.x - b.rad * .3).toFixed(1)}" cy="${(b.y - b.rad * .42).toFixed(1)}" rx="${(b.rad * .5).toFixed(1)}" ry="${(b.rad * .28).toFixed(1)}" transform="rotate(-24 ${(b.x - b.rad * .3).toFixed(1)} ${(b.y - b.rad * .42).toFixed(1)})"/>`).join('');
    const dots = Array.from({ length: 9 }, () => {
      const b = blobs[Math.floor(r() * blobs.length)];
      const a = r() * Math.PI * 2, d = r() * b.rad * .6;
      const col = ['#fff', '#ffe27a', '#fff'][Math.floor(r() * 3)];
      return `<circle cx="${(b.x + Math.cos(a) * d).toFixed(1)}" cy="${(b.y + Math.sin(a) * d * .7 + 4).toFixed(1)}" r="${(1.6 + r() * 1.4).toFixed(1)}" fill="${col}" opacity=".9"/>`;
    }).join('');
    return `<svg class="bush-svg" viewBox="0 0 240 120" aria-hidden="true" focusable="false">
      <ellipse cx="120" cy="118" rx="112" ry="7" fill="#2a8a3a" opacity=".22"/>
      <g fill="${dark}" transform="translate(0 4)">${body}</g>
      <g fill="${mid}">${body}</g>
      <g fill="${light}" opacity=".9">${hi}</g>
      ${dots}
    </svg>`;
  }

  /* ------------------------------- FLORES -------------------------------- */
  const FLOWERS = [
    ['#ff7fb4', '#ffe14d'], ['#ffffff', '#ffc933'], ['#b58cff', '#ffe14d'], ['#ffb3d1', '#ff8a3c'], ['#ffd45e', '#ff7a45'],
  ];
  function flowerSVG(i = 0) {
    const [petal, core] = FLOWERS[i % FLOWERS.length];
    const petals = Array.from({ length: 5 }, (_, k) => `<ellipse cx="20" cy="9" rx="6.2" ry="8" transform="rotate(${k * 72} 20 20)"/>`).join('');
    return `<svg class="flower-svg" viewBox="0 0 40 70" aria-hidden="true" focusable="false">
      <path d="M20 22V68" stroke="#3fae4a" stroke-width="3" stroke-linecap="round"/>
      <path d="M20 52c-9-1-12-8-11-12 7 0 11 5 11 12zM20 58c8-1 11-6 10-10-6 0-10 4-10 10z" fill="#4ec45a"/>
      <g fill="${petal}" stroke="rgba(160,60,110,.28)" stroke-width="1">${petals}</g>
      <circle cx="20" cy="20" r="6.5" fill="${core}" stroke="rgba(160,90,0,.3)" stroke-width="1"/>
    </svg>`;
  }

  /* ------------------------------- CÉU ----------------------------------- */
  function cloudSVG() {
    const id = nextId('cl');
    return `<svg class="cloud-svg" viewBox="0 0 220 100" aria-hidden="true" focusable="false">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".65" stop-color="#fff"/><stop offset="1" stop-color="#ffd9ec"/></linearGradient></defs>
      <g fill="url(#${id})">
        <circle cx="62" cy="58" r="30"/><circle cx="104" cy="42" r="38"/><circle cx="150" cy="56" r="32"/>
        <rect x="30" y="56" width="162" height="34" rx="17"/>
      </g>
      <ellipse cx="92" cy="26" rx="22" ry="8" fill="#fff" opacity=".9" transform="rotate(-18 92 26)"/>
    </svg>`;
  }

  function sunSVG() {
    const id = nextId('sn');
    const rays = Array.from({ length: 12 }, (_, i) => `<rect x="-5" y="-92" width="10" height="26" rx="5" transform="rotate(${i * 30})"/>`).join('');
    return `<svg class="sun-svg" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
      <defs><radialGradient id="${id}" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#fffdf0"/><stop offset=".6" stop-color="#ffec9c"/><stop offset="1" stop-color="#ffd25e"/></radialGradient></defs>
      <g class="sun-rays" fill="#fff3b8" opacity=".75">${rays}</g>
      <circle r="52" fill="url(#${id})"/>
      <ellipse cx="-17" cy="-22" rx="16" ry="8" transform="rotate(-35 -17 -22)" fill="#fff" opacity=".7"/>
    </svg>`;
  }

  /** Colinas em camadas. preserveAspectRatio="none" para esticar na largura. */
  function hillSVG(fill, fill2, variant = 0) {
    const id = nextId('hl');
    const paths = [
      'M0 120C120 40 260 30 420 80S720 120 900 60 1120 20 1200 70V200H0Z',
      'M0 70C160 110 300 110 480 60S800 10 980 70 1140 110 1200 60V200H0Z',
      'M0 90C140 40 320 40 520 90S860 130 1040 70 1160 50 1200 80V200H0Z',
    ];
    return `<svg class="hill-svg" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fill}"/><stop offset="1" stop-color="${fill2}"/></linearGradient></defs>
      <path d="${paths[variant % paths.length]}" fill="url(#${id})"/>
    </svg>`;
  }

  function sparkleSVG(color = '#fff') {
    return `<svg class="sparkle-svg" viewBox="-10 -10 20 20" aria-hidden="true" focusable="false"><path d="M0-9C1.4-3 3-1.4 9 0 3 1.4 1.4 3 0 9-1.4 3-3 1.4-9 0-3-1.4-1.4-3 0-9Z" fill="${color}"/></svg>`;
  }

  /* ------------------------------ UNICÓRNIO ------------------------------ */
  /**
   * O personagem da versão infantil. Está de frente para a direita, em pé.
   * Grupos animados (veja css/kid.css): .u-body (respira), .u-head (balança),
   * .u-mane, .u-tail (balançam), .u-lid (pisca), .u-spark (cintilam).
   */
  /** Versão desenhada em código (reserva). Para voltar a ela, faça unicornSVG() chamar esta função. */
  function unicornDrawnSVG() {
    const id = nextId('un');
    const COAT = `url(#${id}coat)`, FAR = `url(#${id}far)`, HOOF = `url(#${id}hoof)`;
    return `<svg class="unicorn" viewBox="-10 -40 640 660" role="img" aria-label="Unicórnio sorridente" focusable="false">
      <defs>
        <linearGradient id="${id}coat" gradientUnits="userSpaceOnUse" x1="0" y1="140" x2="0" y2="560"><stop offset="0" stop-color="#fffefd"/><stop offset=".55" stop-color="#fdf3fa"/><stop offset="1" stop-color="#f2dcee"/></linearGradient>
        <linearGradient id="${id}far" gradientUnits="userSpaceOnUse" x1="0" y1="400" x2="0" y2="570"><stop offset="0" stop-color="#ecd5e9"/><stop offset="1" stop-color="#e0c4de"/></linearGradient>
        <linearGradient id="${id}horn" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#f2a91f"/><stop offset=".5" stop-color="#ffd95a"/><stop offset="1" stop-color="#fff1a8"/></linearGradient>
        <radialGradient id="${id}iris" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#8fb8ff"/><stop offset=".55" stop-color="#7a5cff"/><stop offset="1" stop-color="#4a2fb8"/></radialGradient>
        <linearGradient id="${id}hoof" x1="0" x2="1"><stop offset="0" stop-color="#d6b8f5"/><stop offset="1" stop-color="#b996e6"/></linearGradient>
      </defs>

      <ellipse class="u-shadow" cx="300" cy="590" rx="238" ry="22" fill="#7a3f8c" opacity=".13"/>

      <!-- cauda -->
      <g class="u-tail" fill="none" stroke-linecap="round">
        <path d="M150 330C60 310 20 390 60 460S110 540 84 566" stroke="#7ec8ff" stroke-width="30"/>
        <path d="M156 340C80 326 50 392 86 450S128 520 106 560" stroke="#7fe3c8" stroke-width="26"/>
        <path d="M160 352C100 344 76 394 106 440S146 500 130 552" stroke="#ffd666" stroke-width="22"/>
        <path d="M164 366C122 360 104 396 126 430S162 480 154 536" stroke="#b79bff" stroke-width="18"/>
        <path d="M166 378C140 376 130 400 146 424S176 462 176 516" stroke="#ff8fc4" stroke-width="14"/>
      </g>

      <g class="u-all">
        <!-- crina de trás do pescoço (fica atrás do corpo) -->
        <g class="u-mane" fill="none" stroke-linecap="round">
          <path d="M452 100C376 108 344 170 360 232S338 296 330 330" stroke="#7ec8ff" stroke-width="34"/>
          <path d="M448 108C386 120 360 172 374 230S352 292 348 322" stroke="#7fe3c8" stroke-width="28"/>
          <path d="M446 114C396 130 374 176 388 226S368 284 366 312" stroke="#ffd666" stroke-width="24"/>
          <path d="M446 122C404 140 388 180 400 222S386 274 386 300" stroke="#b79bff" stroke-width="20"/>
        </g>

        <!-- pernas (desenhadas antes do corpo: o corpo cobre o topo delas) -->
        <path d="M236 410C238 470 242 520 244 548L286 548C286 520 290 470 292 410Z" fill="${FAR}"/>
        <path d="M244 546h42v24c-14 8-28 8-42 0z" fill="${HOOF}" opacity=".85"/>
        <path d="M300 420C302 470 306 520 308 548L350 548C350 520 354 470 356 420Z" fill="${FAR}"/>
        <path d="M308 546h42v24c-14 8-28 8-42 0z" fill="${HOOF}" opacity=".85"/>
        <path d="M330 400C332 470 338 524 340 548L384 548C384 524 390 470 394 400Z" fill="${COAT}"/>
        <path d="M338 546h46v24c-15 8-31 8-46 0z" fill="${HOOF}"/>
        <path d="M120 372C116 440 132 510 138 548L186 548C186 510 192 450 214 404Z" fill="${COAT}"/>
        <path d="M136 546h52v24c-17 8-35 8-52 0z" fill="${HOOF}"/>

        <!-- corpo -->
        <path d="M118 352C108 292 168 262 252 260 336 258 402 284 408 350 414 412 362 456 272 458 190 460 128 420 118 352Z" fill="${COAT}"/>
        <path d="M132 398C172 450 252 468 332 452 382 440 410 400 408 350 392 408 340 440 270 444 210 446 158 430 132 398Z" fill="#ecd3ea" opacity=".6"/>
        <path d="M122 380C128 436 150 470 176 480 168 450 170 420 190 396 166 388 142 386 122 380Z" fill="#ecd3ea" opacity=".55"/>
        <!-- marquinha: estrela dourada -->
        <g transform="translate(196 352) rotate(-8)"><path d="M0-22 7-7 23-5 11 6 14 22 0 14-14 22-11 6-23-5-7-7Z" fill="#ffd95a" stroke="#e9a720" stroke-width="2.5" stroke-linejoin="round"/></g>

        <!-- pescoço -->
        <path d="M312 330C330 262 372 214 412 184L510 214C494 284 468 344 400 402 376 376 346 354 312 330Z" fill="${COAT}"/>
        <path d="M404 394C466 340 494 284 508 220L484 212C476 272 454 330 394 382Z" fill="#ecd3ea" opacity=".6"/>

        <g class="u-head">
          <path d="M404 124C396 84 418 52 446 42 452 72 452 104 442 134Z" fill="${COAT}"/>
          <path d="M414 116C410 88 424 66 442 56 444 82 442 104 436 122Z" fill="#ffc1dc"/>
          <circle cx="462" cy="168" r="74" fill="${COAT}"/>
          <ellipse cx="528" cy="206" rx="52" ry="40" fill="${COAT}"/>
          <path d="M470 232C500 254 548 258 574 222 566 248 536 264 498 260 480 256 470 246 470 232Z" fill="#ecd3ea" opacity=".7"/>
          <!-- chifre -->
          <path d="M458 108C474 72 490 40 506 4 514 44 516 82 508 120Z" fill="url(#${id}horn)" stroke="#e29a14" stroke-width="3" stroke-linejoin="round"/>
          <path d="M466 96l44 -12M472 78l38 -12M480 58l30 -10M488 38l22 -8" stroke="#d98f12" stroke-width="4" stroke-linecap="round" opacity=".75"/>
          <!-- olho -->
          <ellipse cx="486" cy="168" rx="23" ry="29" fill="#fff"/>
          <ellipse cx="490" cy="172" rx="17" ry="23" fill="url(#${id}iris)"/>
          <ellipse cx="492" cy="175" rx="9" ry="13" fill="#2a1760"/>
          <circle cx="498" cy="160" r="6.5" fill="#fff"/><circle cx="483" cy="182" r="3.2" fill="#fff"/>
          <ellipse class="u-lid" cx="486" cy="168" rx="25" ry="31" fill="#fdf3fa"/>
          <path d="M461 152C468 136 502 132 512 152" fill="none" stroke="#4a2a6a" stroke-width="5" stroke-linecap="round"/>
          <path d="M509 145l12-6M512 153l13-2" stroke="#4a2a6a" stroke-width="4" stroke-linecap="round"/>
          <ellipse cx="500" cy="216" rx="20" ry="12" fill="#ff8fb8" opacity=".6"/>
          <ellipse cx="566" cy="204" rx="4.5" ry="6.5" fill="#d78bb5"/>
          <path d="M528 232C544 246 566 240 574 224" fill="none" stroke="#b0608f" stroke-width="4" stroke-linecap="round"/>
          <!-- topete -->
          <g class="u-fringe" fill="none" stroke-linecap="round">
            <path d="M424 112C444 84 476 84 488 110" stroke="#ff8fc4" stroke-width="18"/>
            <path d="M420 130C428 108 446 104 458 112" stroke="#b79bff" stroke-width="14"/>
          </g>
        </g>
      </g>

      <!-- cintilações -->
      <g class="u-sparks">
        <g class="u-spark s1" transform="translate(540 36)"><path d="M0-14C2-4 4-2 14 0 4 2 2 4 0 14-2 4-4 2-14 0-4-2-2-4 0-14Z" fill="#fff6b0"/></g>
        <g class="u-spark s2" transform="translate(470 -6)"><path d="M0-10C1.5-3 3-1.5 10 0 3 1.5 1.5 3 0 10-1.5 3-3 1.5-10 0-3-1.5-1.5-3 0-10Z" fill="#ffd0ea"/></g>
        <g class="u-spark s3" transform="translate(590 112)"><path d="M0-9C1.4-3 3-1.4 9 0 3 1.4 1.4 3 0 9-1.4 3-3 1.4-9 0-3-1.4-1.4-3 0-9Z" fill="#d9ccff"/></g>
        <g class="u-spark s4" transform="translate(120 260)"><path d="M0-9C1.4-3 3-1.4 9 0 3 1.4 1.4 3 0 9-1.4 3-3 1.4-9 0-3-1.4-1.4-3 0-9Z" fill="#fff6b0"/></g>
      </g>
    </svg>`;
  }

  /** O unicórnio do jogo: GIF enviado (assets/unicornio.gif). Com "reduzir movimento" usa o primeiro quadro. */
  function unicornSVG() {
    return `<img class="unicorn-img" src="${reducedMotion() ? CONFIG.paths.unicornStill : CONFIG.paths.unicorn}" alt="Unicórnio" width="480" height="480" draggable="false">`;
  }

  /* ------------------------ ÍCONES: OBSERVE · MEMORIZE · ENCONTRE -------- */
  const ICONS = {
    eye: '<path d="M3 16C7 8.5 12 5 16 5s9 3.5 13 11c-4 7.5-9 11-13 11S7 23.5 3 16Z"/><circle cx="16" cy="16" r="5"/><circle cx="16" cy="16" r="1.6" fill="currentColor" stroke="none"/>',
    brain: '<path d="M16 6c-2-3-7-2.5-8 1.5C4.5 8 3.5 12 6 14c-2 2-1 6 2 6.5.5 3 4 4.5 6 2.5V8"/><path d="M16 6c2-3 7-2.5 8 1.5 3.5.5 4.5 4.5 2 6.5 2 2 1 6-2 6.5-.5 3-4 4.5-6 2.5"/><path d="M16 12h-3M16 17h3"/>',
    search: '<circle cx="13.5" cy="13.5" r="8"/><path d="M19.5 19.5 27 27"/><path d="M10 12.500a4 4 0 0 1 3.5-2.5"/>',
  };
  function iconSVG(name) {
    return `<svg class="pillar__icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
  }

  /* -------------------------- MONTAGEM DO CENÁRIO ------------------------ */
  /**
   * Preenche as duas camadas do topo da página infantil:
   *   sky  → céu, sol, nuvens, estrelinhas
   *   land → colinas, árvores de pirulito (atrás), arbustos, flores, grama (na frente)
   * Ordem de empilhamento (de trás para frente): colinas → pirulitos → arbustos → flores/grama.
   * Assim os pirulitos ficam SEMPRE atrás dos arbustos.
   */
  function buildKidScene(sky, land) {
    const r = rng(2024);
    const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
    sky.replaceChildren(); land.replaceChildren();

    // ---- céu ----
    sky.append(el(`<div class="k-sun">${sunSVG()}</div>`));
    [[6, 20, 190, 70], [34, 9, 150, 90], [56, 41, 230, 62], [80, 12, 170, 80]].forEach(([x, y, w, dur], i) => {
      const c = el(`<div class="k-cloud" style="left:${x}%;top:${y}%;--w:${w}px;--dur:${dur}s;--dly:${-i * 17}s">${cloudSVG()}</div>`);
      sky.append(c);
    });
    for (let i = 0; i < 14; i++) {
      const col = ['#fff', '#fff6b0', '#ffd0ea'][i % 3];
      sky.append(el(`<div class="k-sparkle" style="left:${(r() * 96 + 2).toFixed(1)}%;top:${(r() * 100).toFixed(1)}%;--s:${(10 + r() * 12).toFixed(0)}px;--dly:${(-r() * 4).toFixed(1)}s">${sparkleSVG(col)}</div>`));
    }

    // ---- terra ----
    const layer = (cls) => { const d = document.createElement('div'); d.className = 'k-layer ' + cls; land.append(d); return d; };

    const hillsBack = layer('k-hills-back');
    hillsBack.innerHTML = `<div class="k-hill" style="--b:22%;--h:58%;--o:.9">${hillSVG('#c6f0d4', '#a9e6c0', 0)}</div>
                           <div class="k-hill" style="--b:12%;--h:50%;--o:1">${hillSVG('#b7ec9f', '#9ddc86', 1)}</div>`;

    // pirulitos de trás, do meio e da frente
    const palette = ['pink', 'lilac', 'mint', 'orange', 'blue', 'red', 'yellow'];
    const shapes = ['round', 'tall', 'wide', 'heart'];
    let colorIdx = 0;
    const addTrees = (cls, specs, depth) => {
      const lay = layer(cls);
      specs.forEach(([x, s], i) => {
        const color = palette[(colorIdx++ + depth) % palette.length];
        const shape = shapes[(i * 2 + depth + Math.floor(r() * 2)) % shapes.length];
        const t = el(`<div class="k-tree" style="--x:${x}%;--s:${s};--d:${(6 + r() * 4).toFixed(1)}s;--dly:${(-r() * 8).toFixed(1)}s;--dir:${r() < .5 ? -1 : 1}">${lollipopSVG(color, shape, r() < .5 ? 1 : -1)}</div>`);
        lay.append(t);
      });
    };
    addTrees('k-trees-back',  [[2, .52], [12, .6], [24, .5], [37, .58], [49, .5], [61, .56], [73, .5], [85, .6], [95, .52]], 1);
    addTrees('k-trees-mid',   [[-1, .86], [8, .72], [19, .9], [31, .7], [43, .78], [54, .7], [66, .88], [78, .74], [90, .9], [99, .74]], 3);

    // arbustos: DEPOIS dos pirulitos no DOM → ficam na frente deles
    const bushes = layer('k-bushes');
    [[-2, .9], [13, .7], [27, .84], [42, .66], [56, .92], [70, .72], [83, .86], [97, .9]].forEach(([x, w], i) => {
      bushes.append(el(`<div class="k-bush" style="--x:${x}%;--w:${w};--flip:${i % 2 ? -1 : 1}">${bushSVG(i + 3, i)}</div>`));
    });

    const grass = layer('k-grass');
    grass.innerHTML = `<div class="k-hill k-hill--front">${hillSVG('#8fdc5a', '#6cc84a', 2)}</div>`;
    for (let i = 0; i < 26; i++) {
      const x = (i / 26) * 100 + r() * 3;
      grass.append(el(`<div class="k-flower" style="--x:${x.toFixed(1)}%;--b:${(r() * 9 - 1).toFixed(1)}%;--s:${(.2 + r() * .14).toFixed(2)};--dly:${(-r() * 4).toFixed(1)}s">${flowerSVG(i + Math.floor(r() * 3))}</div>`));
    }
    for (let i = 0; i < 8; i++) {
      grass.append(el(`<div class="k-sparkle k-sparkle--land" style="left:${(r() * 96 + 2).toFixed(1)}%;bottom:${(20 + r() * 60).toFixed(0)}%;--s:${(9 + r() * 10).toFixed(0)}px;--dly:${(-r() * 4).toFixed(1)}s">${sparkleSVG(i % 2 ? '#fff6b0' : '#fff')}</div>`));
    }
  }

  return { lollipopSVG, bushSVG, flowerSVG, cloudSVG, sunSVG, hillSVG, sparkleSVG, unicornSVG, unicornDrawnSVG, iconSVG, buildKidScene, rng };
})();
