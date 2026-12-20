/* ==========================================================================
   O JOGO DO KIM — MOTOR DO JOGO
   --------------------------------------------------------------------------
   Tudo aqui é independente da aparência: serve para o tema infantil, para o
   adulto e para qualquer tema futuro.

     1. Utilidades ....... aleatório, texto, armazenamento
     2. Objetos .......... sorteio e posicionamento dentro da caixa
     3. Cronômetro ....... um único cronômetro ativo por rodada
     4. Correção ......... normalização, sinônimos, pontuação
     5. Recordes ......... separados por tema, modalidade e dificuldade
   ========================================================================== */
'use strict';

/* ==========================================================================
   1. UTILIDADES
   ========================================================================== */
const $ = (sel, root = document) => root.querySelector(sel);
const rand = (min, max) => min + Math.random() * (max - min);
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Embaralha uma cópia da lista (Fisher–Yates). */
function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Texto comparável: minúsculas, sem acentos, sem pontuação, sem espaços sobrando e sem artigo no começo. */
function normalize(text) {
  let s = String(text)
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  s = s.replace(/^(?:(?:o|a|os|as|um|uma|uns|umas)\s+)+(?=\S)/, '');
  return s;
}

/** Armazenamento seguro: se o navegador bloquear o localStorage, o jogo continua funcionando. */
const store = {
  data: { records: {}, prefs: {} },
  load() {
    try {
      const raw = localStorage.getItem(CONFIG.storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        this.data = { records: parsed.records || {}, prefs: parsed.prefs || {} };
      }
    } catch (_) { /* segue sem salvar */ }
  },
  save() {
    try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(this.data)); } catch (_) { /* ignora */ }
  },
};

/* ==========================================================================
   2. SELEÇÃO E POSICIONAMENTO DOS OBJETOS
   ========================================================================== */

/** Sorteia `count` objetos diferentes (nunca repete na mesma rodada). */
function pickObjects(count, theme) {
  const pool = OBJECTS.filter((o) => theme !== 'kid' || !o.adultOnly);
  return shuffle(pool).slice(0, Math.min(count, pool.length));
}

/**
 * Calcula posição, tamanho e rotação de cada objeto.
 * Coordenadas: largura do chão da caixa = 1; altura = `aspect` (altura/largura).
 * Cada objeto é tratado como um círculo. Sorteamos várias posições e ficamos com a
 * mais afastada dos objetos já colocados (distribui bem e evita sobreposição).
 */
function layoutObjects(objects, aspect) {
  const L = CONFIG.layout;
  const n = objects.length;
  let base = Math.min(L.maxSize, Math.sqrt((L.fill * aspect) / n));
  let best = null;
  // Se algum par de objetos ficar encavalado, tenta de novo com objetos um pouco menores.
  for (let attempt = 0; attempt < 6; attempt++) {
    const placed = placeAll(objects, aspect, base);
    const worst = placed.reduce((m, p) => Math.min(m, p.clearance), Infinity);
    if (!best || worst > best.worst) best = { placed, worst };
    if (worst >= 0) break;
    base *= 0.94;
  }
  return best.placed;
}

function placeAll(objects, aspect, base) {
  const L = CONFIG.layout;
  const specs = objects
    .map((obj) => ({ obj, size: base * rand(...L.sizeJitter) * (obj.scale || 1), rot: rand(-L.maxRotation, L.maxRotation) }))
    .sort((a, b) => b.size - a.size);   // coloca os maiores primeiro

  const placed = [];
  for (const spec of specs) {
    const half = spec.size / 2;
    const r = half * L.spacing;
    let best = null;
    for (let t = 0; t < L.tries; t++) {
      const x = rand(half, 1 - half);
      const y = rand(half, aspect - half);
      let clearance = Infinity;
      for (const p of placed) {
        clearance = Math.min(clearance, Math.hypot(x - p.x, y - p.y) - (r + p.r));
      }
      if (!best || clearance > best.clearance) best = { x, y, clearance };
    }
    placed.push({ ...spec, x: best.x, y: best.y, r, clearance: best.clearance });
  }
  return placed;
}

/** Cria os elementos <img> dos objetos dentro da área livre da caixa. */
function renderObjects(placed, aspect, container) {
  container.replaceChildren();
  container.classList.remove('vanish');
  const frag = document.createDocumentFragment();
  placed.forEach((p, i) => {
    const img = document.createElement('img');
    img.className = 'obj' + (p.obj.photo ? ' obj--photo' : '');
    img.src = p.obj.img;
    img.alt = '';
    img.draggable = false;
    img.decoding = 'async';
    img.style.left = ((p.x - p.size / 2) * 100).toFixed(3) + '%';
    img.style.top = (((p.y - p.size / 2) / aspect) * 100).toFixed(3) + '%';
    img.style.width = (p.size * 100).toFixed(3) + '%';
    img.style.setProperty('--rot', p.rot.toFixed(1) + 'deg');
    img.style.animationDelay = (i * 25) + 'ms';
    frag.appendChild(img);
  });
  container.appendChild(frag);
}

/** Pré-carrega as imagens da rodada para não "pipocarem" depois que o cronômetro começa. */
function preload(objects) {
  return Promise.all(objects.map((o) => new Promise((resolve) => {
    const im = new Image();
    im.onload = im.onerror = resolve;
    im.src = o.img;
  })));
}

/* ==========================================================================
   3. CRONÔMETRO  (só existe um ativo por vez)
   ========================================================================== */
const timer = { interval: null, timeouts: new Set() };

function stopTimer() {
  clearInterval(timer.interval);
  timer.interval = null;
  timer.timeouts.forEach(clearTimeout);
  timer.timeouts.clear();
}

/** setTimeout registrado, para poder cancelar tudo ao sair da rodada. */
function later(fn, ms) {
  const id = setTimeout(() => { timer.timeouts.delete(id); fn(); }, ms);
  timer.timeouts.add(id);
  return id;
}

/** Contagem regressiva com precisão de relógio. onTick recebe os segundos restantes (inteiro) e a fração restante. */
function startCountdown(seconds, onTick, onDone) {
  stopTimer();
  const end = performance.now() + seconds * 1000;
  const step = () => {
    const left = Math.max(0, end - performance.now());
    onTick(Math.ceil(left / 1000), left / (seconds * 1000));
    if (left <= 0) { stopTimer(); onDone(); }
  };
  step();
  timer.interval = setInterval(step, 100);
}

/** 75 → "01:15"; em rodadas curtas mostra só os segundos. */
function formatTime(sec, totalSeconds) {
  if (totalSeconds >= 60) {
    const m = Math.floor(sec / 60), s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }
  return String(sec);
}

/* ==========================================================================
   4. CORREÇÃO DAS RESPOSTAS
   ========================================================================== */

/** nome normalizado (nome oficial + sinônimos) → id do objeto */
const LOOKUP = new Map();
for (const o of OBJECTS) {
  for (const name of [o.name, ...(o.synonyms || [])]) LOOKUP.set(normalize(name), o.id);
}

/** Distância de edição limitada a 1 (suficiente para "uma letra errada"). */
function withinOneEdit(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (a.length < b.length) j++;
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

/** Tira o "s" final de cada palavra (fones → fone, maçãs → maca). */
const singular = (s) => s.split(' ').map((w) => (w.length > 3 ? w.replace(/s$/, '') : w)).join(' ');

/** Descobre a qual objeto da biblioteca uma resposta normalizada se refere (ou null). */
function matchObject(norm) {
  if (!norm) return null;
  if (LOOKUP.has(norm)) return LOOKUP.get(norm);
  const sing = singular(norm);
  if (LOOKUP.has(sing)) return LOOKUP.get(sing);
  if (CONFIG.fuzzyMinLength && norm.length >= CONFIG.fuzzyMinLength) {
    const hits = new Set();
    for (const [key, id] of LOOKUP) {
      if (key.length >= CONFIG.fuzzyMinLength && (withinOneEdit(norm, key) || withinOneEdit(sing, key))) hits.add(id);
    }
    if (hits.size === 1) return [...hits][0];   // só aceita se não houver dúvida
  }
  return null;
}

/** Separa o texto digitado em respostas (vírgula, ponto e vírgula ou quebra de linha). */
function parseAnswers(text) {
  return text.split(/[\n\r,;]+/).map((s) => s.trim().replace(/\s+/g, ' ')).filter(Boolean);
}

/**
 * Corrige a rodada.
 * Retorna { hits, missed, wrong, score, max } — cada objeto vale 1 ponto, no máximo uma vez.
 */
function checkAnswers(text, roundObjects) {
  const inRound = new Set(roundObjects.map((o) => o.id));
  const hitIds = new Set();
  const wrong = [];
  const wrongSeen = new Set();

  for (const raw of parseAnswers(text)) {
    const norm = normalize(raw);
    if (!norm) continue;
    const id = matchObject(norm);
    if (id && inRound.has(id)) {
      hitIds.add(id);                       // repetir a mesma resposta não soma de novo
    } else if (!wrongSeen.has(norm)) {
      wrongSeen.add(norm);
      wrong.push(raw);
    }
  }
  const hits = roundObjects.filter((o) => hitIds.has(o.id));
  const missed = roundObjects.filter((o) => !hitIds.has(o.id));
  return { hits, missed, wrong, score: hits.length, max: roundObjects.length };
}

/* ==========================================================================
   5. RECORDES  (separados por tema, modalidade e dificuldade)
   ========================================================================== */
const recordKey = (theme, modality, level) => `${theme}:${modality}:${level}`;
const getRecord = (theme, modality, level) => store.data.records[recordKey(theme, modality, level)];

/** Salva se for maior que o anterior (ou se for a primeira partida). Retorna true se bateu o recorde. */
function saveRecord(theme, modality, level, score) {
  const key = recordKey(theme, modality, level);
  const prev = store.data.records[key];
  if (prev === undefined || score > prev) {
    store.data.records[key] = score;
    store.save();
    return (prev !== undefined && score > prev) || (prev === undefined && score > 0);
  }
  return false;
}
