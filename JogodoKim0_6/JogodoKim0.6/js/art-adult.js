/* ==========================================================================
   O JOGO DO KIM — ARTE DO TEMA ADULTO
   --------------------------------------------------------------------------
   As imagens prontas (floresta, lua, névoa, militar, caixa) ficam em assets/.
   O que falta é gerado aqui em código:

     woodURI() ....... textura de madeira escurecida (placas de dificuldade)
     paperURI() ...... papel militar envelhecido (painel "documento de campo")
     firSVG() ........ silhuetas de pinheiros em primeiro plano
     PLANK_SHAPES .... contornos irregulares das placas
     buildAdultScene() monta o cenário noturno do topo da página

   Para usar uma textura de madeira de verdade (foto), basta trocar as
   variáveis --wood-1 … --wood-4 em applyAdultTextures() por url(assets/...).
   ========================================================================== */
'use strict';

const ART_ADULT = (() => {
  const uri = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

  /** Madeira escura com veios horizontais, nós e leve desgaste. */
  function woodURI(seed = 1) {
    const r = ART.rng(seed * 131 + 7);
    const kx = 90 + r() * 460, ky = 60 + r() * 120, kr = 14 + r() * 10;
    const cracks = Array.from({ length: 3 }, () => {
      const y = 20 + r() * 200, x = r() * 520, len = 40 + r() * 110;
      return `<path d="M${x.toFixed(0)} ${y.toFixed(0)}h${len.toFixed(0)}" stroke="#1d1108" stroke-width="1.6" opacity=".55"/>`;
    }).join('');
    return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="240" viewBox="0 0 640 240" preserveAspectRatio="none">
      <defs>
        <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e4c30"/><stop offset=".5" stop-color="#58391f"/><stop offset="1" stop-color="#3f2916"/></linearGradient>
        <filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0035 0.17" numOctaves="4" seed="${seed}"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .055  0 0 0 0 .02  2.1 0 0 0 -.7"/></filter>
        <filter id="h" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.3" numOctaves="3" seed="${seed + 9}"/><feColorMatrix values="0 0 0 0 .8  0 0 0 0 .58  0 0 0 0 .34  0 1.7 0 0 -.92"/></filter>
        <radialGradient id="k"><stop offset="0" stop-color="#1f1209"/><stop offset=".55" stop-color="#3a2412" stop-opacity=".9"/><stop offset="1" stop-color="#3a2412" stop-opacity="0"/></radialGradient>
        <linearGradient id="e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".12" stop-color="#000" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
      </defs>
      <rect width="640" height="240" fill="url(#b)"/>
      <rect width="640" height="240" filter="url(#g)"/>
      <rect width="640" height="240" filter="url(#h)" opacity=".45"/>
      ${cracks}
      <ellipse cx="${kx.toFixed(0)}" cy="${ky.toFixed(0)}" rx="${(kr * 2.6).toFixed(0)}" ry="${kr.toFixed(0)}" fill="url(#k)"/>
      <ellipse cx="${kx.toFixed(0)}" cy="${ky.toFixed(0)}" rx="${(kr * 1.5).toFixed(0)}" ry="${(kr * .55).toFixed(0)}" fill="none" stroke="#1d1108" stroke-width="1.5" opacity=".6"/>
      <rect width="640" height="240" fill="url(#e)"/>
    </svg>`);
  }

  /** Papel cáqui envelhecido, com manchas leves. */
  function paperURI() {
    return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600">
      <filter id="p" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="4" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .27  0 0 0 0 .12  0 0 0 .22 0"/></filter>
      <filter id="s" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .01" numOctaves="3" seed="12" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .32  0 0 0 0 .12  0 0 0 .5 -.12"/></filter>
      <rect width="600" height="600" fill="#d9ccA0"/>
      <rect width="600" height="600" filter="url(#s)"/>
      <rect width="600" height="600" filter="url(#p)"/>
    </svg>`);
  }

  /** Pinheiro em silhueta (primeiro plano). viewBox 100 × 300. */
  function firSVG(shade = '#050806') {
    let tiers = '';
    const n = 9;
    for (let i = 0; i < n; i++) {
      const top = 14 + i * 28, w = 18 + i * 8.2, h = 54;
      tiers += `<path d="M50 ${top}L${50 - w / 2 - 4} ${top + h}Q50 ${top + h - 8} ${50 + w / 2 + 4} ${top + h}Z"/>`;
    }
    return `<svg class="fir" viewBox="0 0 100 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <g fill="${shade}">${tiers}<rect x="46" y="260" width="8" height="40"/></g></svg>`;
  }

  /** Contornos irregulares das placas (polygon do clip-path), um por posição. */
  const PLANK_SHAPES = [
    'polygon(1.2% 9%, 6% 3.5%, 27% 6%, 51% 2%, 75% 6%, 94% 2.5%, 99.4% 11%, 97.4% 36%, 99.6% 62%, 98.2% 90%, 91% 97%, 67% 94%, 45% 98%, 21% 94.5%, 5% 98%, .4% 80%, 2.4% 52%, 0% 26%)',
    'polygon(.6% 6%, 8% 2%, 31% 5%, 55% 1.5%, 79% 4.5%, 95% 2%, 99% 10%, 100% 40%, 97.8% 66%, 99.4% 91%, 93% 98%, 70% 95%, 46% 98.5%, 24% 95%, 6% 97%, 1% 84%, 3% 54%, 0% 30%)',
    'polygon(2% 10%, 5% 4%, 25% 5%, 49% 2.5%, 73% 5.5%, 92% 1.5%, 99% 8%, 97% 33%, 100% 60%, 98.6% 88%, 90% 96.5%, 65% 95%, 43% 98%, 19% 95.5%, 3.5% 97.5%, 0% 79%, 2.6% 49%, .4% 24%)',
    'polygon(.8% 7%, 7% 2.5%, 29% 5.5%, 53% 2%, 77% 6%, 96% 3%, 99.6% 12%, 98% 38%, 100% 64%, 98.6% 92%, 92% 98%, 68% 95.5%, 47% 98%, 22% 94%, 4% 98%, 0% 83%, 2% 52%, .6% 27%)',
  ];

  /** Define as variáveis de textura no :root (usadas em css/adult.css). */
  function applyAdultTextures() {
    const root = document.documentElement;
    for (let i = 1; i <= 4; i++) root.style.setProperty(`--wood-${i}`, woodURI(i * 3 + 2));
    PLANK_SHAPES.forEach((p, i) => root.style.setProperty(`--plank-${i + 1}`, p));
    root.style.setProperty('--paper', paperURI());
  }

  /**
   * Cenário noturno do topo da página.
   *   sky  → estrelas, lua, névoa
   *   land → floresta distante, floresta próxima, pinheiros em primeiro plano, luzes distantes
   */
  function buildAdultScene(sky, land) {
    const r = ART.rng(77);
    sky.replaceChildren(); land.replaceChildren();
    const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

    sky.append(el('<div class="a-stars"></div>'));
    sky.append(el('<div class="a-moon"><img src="assets/cenario/Lua.png" alt="" width="550" height="548"></div>'));
    sky.append(el('<div class="a-mist a-mist--high"></div>'));

    land.append(el('<div class="a-forest a-forest--back"></div>'));
    // luzes artificiais distantes (acampamento), muito discretas
    land.append(el('<div class="a-light" style="left:23%;bottom:46%;--dly:-1.1s"></div>'));
    land.append(el('<div class="a-light" style="left:71%;bottom:41%;--dly:-3.4s"></div>'));
    land.append(el('<div class="a-mist a-mist--low"></div>'));
    land.append(el('<div class="a-forest a-forest--front"></div>'));

    const fg = el('<div class="a-fg"></div>');
    const side = (cls, specs) => specs.forEach(([x, h, d], i) => {
      fg.append(el(`<div class="a-fir ${cls}" style="--x:${x}%;--h:${h};--d:${d}s;--dly:${(-r() * 6).toFixed(1)}s">${firSVG(i % 2 ? '#040605' : '#070b08')}</div>`));
    });
    side('', [[-2, 1.02, 9], [6, .8, 11], [13, .62, 10], [87, .6, 12], [94, .84, 9.5], [102, 1.04, 11]]);
    land.append(fg);
  }

  return { woodURI, paperURI, firSVG, PLANK_SHAPES, applyAdultTextures, buildAdultScene };
})();
