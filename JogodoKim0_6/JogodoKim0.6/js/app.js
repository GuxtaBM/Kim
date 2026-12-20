/* ==========================================================================
   O JOGO DO KIM — APLICAÇÃO (interface e fluxo da rodada)
   --------------------------------------------------------------------------
   Une o motor (engine.js), a configuração (config.js) e a arte (art-*.js).
   A troca de tema só muda textos, cenário e classes CSS — a mecânica é a mesma.

     1. Estado e atalhos
     2. Tema (interruptor, textos, cenário)
     3. Seleção (modalidade e dificuldade)
     4. Rodada (caixa, cronômetro, respostas, resultado)
     5. Eventos e inicialização
   ========================================================================== */
'use strict';

/* ==========================================================================
   1. ESTADO E ATALHOS
   ========================================================================== */
const state = {
  theme: CONFIG.defaultTheme,
  modality: 'normal',
  level: 'facil',
  round: null,      // dados da rodada em andamento
  token: 0,         // muda a cada rodada: callbacks antigos se ignoram
};

const els = {};
const T = () => CONFIG.themes[state.theme];
const levelsOf = (modality = state.modality) => CONFIG.modalities[modality].levels;
const levelCfg = () => levelsOf().find((l) => l.id === state.level) || levelsOf()[0];
/** "extremo" (normal) e "ultimo" (pós) são o mesmo 4º nível. */
const levelKey = (id) => (['extremo', 'ultimo'].includes(id) ? 'ultimo' : id);

function announce(msg) {
  els.live.textContent = '';
  requestAnimationFrame(() => { els.live.textContent = msg; });
}

/** Mostra uma tela e esconde as outras. */
function showView(name, { focus = true } = {}) {
  const views = { home: els.home, round: els.round, answer: els.answer, result: els.result };
  for (const [key, el] of Object.entries(views)) el.hidden = key !== name;
  els.home.classList.remove('is-leaving');
  document.body.dataset.view = name;
  window.scrollTo(0, 0);
  if (!focus) return;
  const target = { home: els.title, answer: $('#answerTitle'), result: $('#resultTitle') }[name];
  if (target) target.focus({ preventScroll: true });
}

/* ==========================================================================
   2. TEMA
   ========================================================================== */

/** Aplica textos, cenário e cores do tema atual. */
function applyTheme() {
  const t = T();
  const kid = state.theme === 'kid';
  const root = document.documentElement;
  root.dataset.theme = state.theme;
  $('meta[name="theme-color"]').setAttribute('content', t.themeColor);

  // interruptor
  els.toggle.setAttribute('aria-checked', String(!kid));
  els.toggle.setAttribute('aria-label', `Tema: ${t.label}. Alternar entre criança e adulto`);

  // título
  els.title.textContent = t.title;
  els.tagline.textContent = t.tagline;

  // seleção
  $('#tab-normal').textContent = t.tabs.normal;
  $('#tab-pos').textContent = t.tabs.pos;
  $('#modalityTabs').setAttribute('aria-label', t.tabsLabel);
  $('#pickerCaption').textContent = t.pickerCaption;
  els.startBtn.textContent = t.start;

  // cenário e ilustrações
  if (kid) ART.buildKidScene(els.sky, els.land);
  else ART_ADULT.buildAdultScene(els.sky, els.land);
  buildAbout();

  // rodada, resposta, resultado
  $('#leaveRound').textContent = t.leave;
  $('#answerKicker').textContent = t.answerKicker;
  $('#answerTitle').textContent = t.answerTitle;
  $('#answerHint').textContent = t.answerHint;
  els.answerInput.placeholder = t.answerPlaceholder;
  $('#checkBtn').textContent = t.check;
  $('#resultKicker').textContent = t.resultKicker;
  $('#resultTitle').textContent = t.resultTitle;
  $('#hitsLabel').textContent = t.hits;
  $('#missLabel').textContent = t.missed;
  $('#wrongLabel').textContent = t.wrong;
  $('#recordTitle').textContent = t.recordTitle;
  els.againBtn.textContent = t.again;
  els.backBtn.textContent = t.back;
  $('#footerNote').textContent = t.footer;

  updatePosBanner();
  renderLevels();
}

/** Seção "Sobre o jogo": textos, pilares e ilustração do tema. */
function buildAbout() {
  const t = T();
  $('#aboutTitle').textContent = t.aboutTitle;
  const body = $('#aboutBody');
  body.replaceChildren();
  t.about.forEach((txt) => { const p = document.createElement('p'); p.textContent = txt; body.appendChild(p); });

  const icons = ['eye', 'brain', 'search'];
  const pillars = $('#pillars');
  pillars.replaceChildren();
  t.pillars.forEach((name, i) => {
    const li = document.createElement('li');
    li.className = 'pillar';
    li.innerHTML = ART.iconSVG(icons[i]) + '<span class="pillar__name"></span>';
    li.querySelector('.pillar__name').textContent = name;
    pillars.appendChild(li);
  });

  const closing = $('#aboutClosing');
  closing.textContent = t.aboutClosing;
  closing.hidden = !t.aboutClosing;

  const art = $('#aboutArt');
  art.replaceChildren();
  if (state.theme === 'kid') {
    art.innerHTML = '<div class="about__spark about__spark--a"></div><div class="about__spark about__spark--b"></div><div class="about__spark about__spark--c"></div>' + ART.unicornSVG();
  } else {
    const img = document.createElement('img');
    img.src = CONFIG.paths.militar;
    img.alt = '';
    img.width = 684; img.height = 760;
    img.loading = 'lazy';
    art.appendChild(img);
  }
}

/** Troca de tema com um pequeno fade (a tela inicial é a única que mostra o interruptor). */
function setTheme(theme, { silent = false } = {}) {
  if (theme === state.theme || state.round) return;
  const swap = () => {
    state.theme = theme;
    if (CONFIG.rememberTheme) { store.data.prefs.theme = theme; store.save(); }
    applyTheme();
    if (!silent) announce(`Modo ${T().label.toLowerCase()} ativado`);
  };
  if (reducedMotion()) { swap(); return; }
  els.home.classList.add('is-swapping');
  later(() => {
    swap();
    requestAnimationFrame(() => els.home.classList.remove('is-swapping'));
  }, 170);
}

/** Clique no interruptor: o lado clicado decide (esquerda = criança, direita = adulto). */
function onToggleClick(e) {
  const rect = els.toggle.getBoundingClientRect();
  const hasPointer = e.detail > 0 && e.clientX >= rect.left && e.clientX <= rect.right;
  const side = hasPointer ? (e.clientX - rect.left < rect.width / 2 ? 'kid' : 'adult')
                          : (state.theme === 'kid' ? 'adult' : 'kid');   // teclado: alterna
  setTheme(side);
}

/* ==========================================================================
   3. SELEÇÃO
   ========================================================================== */

/** Cartões de dificuldade do tema e da modalidade atuais (marshmallows ou placas). */
function renderLevels() {
  const names = T().levelNames[state.modality];
  els.levels.replaceChildren();
  levelsOf().forEach((lvl, i) => {
    const rec = getRecord(state.theme, state.modality, lvl.id);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'level' + (rec !== undefined ? ' has-record' : '');
    b.setAttribute('role', 'radio');
    b.dataset.level = lvl.id;
    b.dataset.rank = String(i + 1);
    const col = CONFIG.levelColors[state.theme][levelKey(lvl.id)];
    b.style.setProperty('--lvl', col.color);
    if (col.halo) b.dataset.halo = '1';
    if (col.glow) b.style.setProperty('--glow', col.glow);
    b.style.setProperty('--wood', `var(--wood-${(i % 4) + 1})`);
    b.style.setProperty('--shape', `var(--plank-${(i % 4) + 1})`);
    const selected = lvl.id === state.level;
    b.setAttribute('aria-checked', String(selected));
    b.tabIndex = selected ? 0 : -1;
    b.innerHTML =
      '<span class="level__fx" aria-hidden="true"></span>' +
      '<span class="level__screw level__screw--tl" aria-hidden="true"></span><span class="level__screw level__screw--tr" aria-hidden="true"></span>' +
      '<span class="level__screw level__screw--bl" aria-hidden="true"></span><span class="level__screw level__screw--br" aria-hidden="true"></span>' +
      `<span class="level__rank" aria-hidden="true">${'<i></i>'.repeat(i + 1)}</span>` +
      '<span class="level__name"></span>' +
      '<span class="level__record"></span>' +
      '<span class="level__check" aria-hidden="true">✓</span>';
    b.querySelector('.level__name').textContent = names[lvl.id];
    if (rec !== undefined) b.querySelector('.level__record').textContent = `★ ${T().recordLabel}: ${rec}`;
    els.levels.appendChild(b);
  });
}

function selectLevel(id, { focus = false } = {}) {
  state.level = id;
  store.data.prefs.level = id;
  store.save();
  els.levels.querySelectorAll('.level').forEach((b) => {
    const on = b.dataset.level === id;
    b.setAttribute('aria-checked', String(on));
    b.tabIndex = on ? 0 : -1;
    if (on && focus) b.focus();
  });
}

function updatePosBanner() {
  const banner = $('#posBanner');
  const text = T().posBanner;
  banner.textContent = text;
  banner.hidden = !(text && state.modality === 'pos');
}

function selectModality(modality) {
  state.modality = modality;
  store.data.prefs.modality = modality;
  store.save();
  // o 4º nível de uma modalidade corresponde ao 4º da outra
  const swap = { extremo: 'ultimo', ultimo: 'extremo' };
  if (!levelsOf().some((l) => l.id === state.level)) state.level = swap[state.level] || 'facil';
  document.querySelectorAll('.tab').forEach((t) => {
    const on = t.dataset.modality === modality;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
  });
  $('#picker').dataset.modality = modality;
  updatePosBanner();
  renderLevels();
}

/* ==========================================================================
   4. RODADA
   ========================================================================== */

/** Prepara a caixa do tema atual (imagem, proporção e área livre) e devolve a proporção altura/largura do chão. */
function setupBox() {
  const cfg = CONFIG.boxes[state.theme];
  const [bw, bh] = cfg.size;
  const f = cfg.floor;
  const box = els.box;
  box.style.setProperty('--box-ratio', (bw / bh).toFixed(5));
  box.style.setProperty('--in-left', ((f.x / bw) * 100).toFixed(3) + '%');
  box.style.setProperty('--in-top', ((f.y / bh) * 100).toFixed(3) + '%');
  box.style.setProperty('--in-w', ((f.w / bw) * 100).toFixed(3) + '%');
  box.style.setProperty('--in-h', ((f.h / bh) * 100).toFixed(3) + '%');
  els.boxImg.src = cfg.img;
  return f.h / f.w;
}

function setTimerUI({ mode, label, value, fraction = 1 }) {
  const el = els.timer;
  el.classList.toggle('is-prep', mode === 'prep');
  el.classList.toggle('is-low', mode === 'run' && Number(value) <= 3 && !String(value).includes(':'));
  el.classList.remove('is-done');
  els.timerLabel.textContent = label;
  els.timerValue.textContent = value;
  els.timerFill.style.transform = `scaleX(${fraction})`;
}

/** Cancela qualquer coisa que ainda esteja rodando (cronômetro, transições). */
function cancelRound() {
  state.token++;
  stopTimer();
  state.round = null;
}

async function startRound() {
  cancelRound();
  const token = state.token;
  const lvl = levelCfg();
  const t = T();
  const fromHome = !els.home.hidden;

  // sorteio e posições
  const objects = pickObjects(lvl.objects, state.theme);
  const aspect = setupBox();
  const placed = layoutObjects(objects, aspect);
  state.round = { objects, placed, aspect, level: lvl, modality: state.modality, theme: state.theme };

  els.roundTag.textContent = `${t.tabs[state.modality]} · ${t.levelNames[state.modality][lvl.id]}`;
  els.boxInner.replaceChildren();
  setTimerUI({ mode: 'prep', label: t.roundPrep, value: CONFIG.prepSeconds || '' });

  // transição da tela inicial até a caixa (aproxima e some)
  const imagesReady = Promise.all([preload(objects), new Promise((r) => { els.boxImg.onload = els.boxImg.onerror = r; if (els.boxImg.complete) r(); })]);
  if (fromHome && !reducedMotion()) {
    els.home.classList.add('is-leaving');
    await new Promise((r) => later(r, 430));
  }
  if (token !== state.token) return;
  showView('round', { focus: false });
  if (!reducedMotion()) {
    els.box.classList.remove('zoom-in');
    void els.box.offsetWidth;           // reinicia a animação
    els.box.classList.add('zoom-in');
  }
  await imagesReady;
  if (token !== state.token) return;
  announce(`${lvl.objects} objetos na caixa. Memorize.`);

  const begin = () => {
    if (token !== state.token) return;
    renderObjects(placed, aspect, els.boxInner);
    startCountdown(
      lvl.seconds,
      (sec, frac) => setTimerUI({ mode: 'run', label: t.roundGo, value: formatTime(sec, lvl.seconds), fraction: frac }),
      () => { if (token === state.token) endObservation(); }
    );
  };

  if (CONFIG.prepSeconds > 0) {
    startCountdown(
      CONFIG.prepSeconds,
      (sec) => setTimerUI({ mode: 'prep', label: t.roundPrep, value: sec }),
      begin
    );
  } else {
    begin();
  }
}

/** O tempo acabou: some com os objetos e leva para a resposta. */
function endObservation() {
  const token = state.token;
  stopTimer();
  const t = T();
  els.boxInner.classList.add('vanish');
  els.timer.classList.remove('is-low');
  els.timer.classList.add('is-done');
  els.timerLabel.textContent = t.timeUp;
  els.timerValue.textContent = '0';
  els.timerFill.style.transform = 'scaleX(0)';
  announce(t.timeUp);
  later(() => {
    if (token !== state.token) return;
    openAnswer();
  }, CONFIG.afterTimeUpMs);
}

function openAnswer() {
  els.answerInput.value = '';
  $('#answerLead').textContent = T().answerLead(state.round.objects.length);
  showView('answer');
  els.answerInput.focus();
}

function submitAnswers() {
  if (!state.round) return;
  const r = state.round;
  const res = checkAnswers(els.answerInput.value, r.objects);
  const isRecord = saveRecord(r.theme, r.modality, r.level.id, res.score);
  renderResult(res, isRecord);
  showView('result');
}

function chipList(ul, items, emptyText, build) {
  ul.replaceChildren();
  if (!items.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = emptyText;
    ul.appendChild(li);
    return;
  }
  items.forEach((it) => ul.appendChild(build(it)));
}

function objectChip(o) {
  const li = document.createElement('li');
  const img = document.createElement('img');
  img.src = o.img; img.alt = ''; img.width = 36; img.height = 36;
  const span = document.createElement('span');
  span.textContent = o.name;
  li.append(img, span);
  return li;
}

function renderResult(res, isRecord) {
  const t = T();
  const r = state.round;
  $('#scoreNum').textContent = res.score;
  $('#scoreMax').textContent = res.max;
  $('#scoreLabel').textContent = t.scoreLabel;
  $('#scoreSub').textContent = t.scoreMaxLabel(res.max);
  els.scoreRecord.hidden = !isRecord;
  els.scoreRecord.textContent = isRecord ? '★ ' + t.newRecord : '';

  const rec = getRecord(r.theme, r.modality, r.level.id);
  $('#recordValue').textContent = rec === undefined ? '–' : rec;
  $('#recordMax').textContent = rec === undefined ? '' : ` / ${res.max}`;

  $('#hitsCount').textContent = `(${res.hits.length})`;
  $('#missCount').textContent = `(${res.missed.length})`;
  $('#wrongCount').textContent = `(${res.wrong.length})`;
  chipList($('#hitsList'), res.hits, t.noneHits, objectChip);
  chipList($('#missList'), res.missed, t.noneMissed, objectChip);
  chipList($('#wrongList'), res.wrong, t.noneWrong, (txt) => {
    const li = document.createElement('li');
    const span = document.createElement('span');
    span.textContent = txt;
    li.appendChild(span);
    return li;
  });

  // frase do unicórnio (só no tema infantil)
  const verdict = $('#verdict');
  if (t.verdicts) {
    const frac = res.max ? res.score / res.max : 0;
    const v = t.verdicts.find((x) => frac >= x.min) || t.verdicts[t.verdicts.length - 1];
    verdict.innerHTML = '<div class="verdict__bubble"></div><div class="verdict__art"></div>';
    verdict.querySelector('.verdict__bubble').textContent = v.text;
    verdict.querySelector('.verdict__art').innerHTML = ART.unicornSVG();
    verdict.hidden = false;
  } else {
    verdict.hidden = true;
    verdict.replaceChildren();
  }

  announce(`${res.score} de ${res.max}. ${res.hits.length} acertos, ${res.missed.length} esquecidos, ${res.wrong.length} respostas incorretas.`);
}

function leaveToHome() {
  cancelRound();
  renderLevels();           // atualiza os recordes
  showView('home');
}

/* ==========================================================================
   5. EVENTOS E INICIALIZAÇÃO
   ========================================================================== */
function init() {
  Object.assign(els, {
    live: $('#live'), home: $('#home'), round: $('#round'), answer: $('#answer'), result: $('#result'),
    title: $('#title'), tagline: $('#tagline'), levels: $('#levels'), startBtn: $('#startBtn'),
    toggle: $('#themeToggle'), sky: $('#heroSky'), land: $('#heroLand'),
    timer: $('#timer'), timerLabel: $('#timerLabel'), timerValue: $('#timerValue'), timerFill: $('#timerFill'),
    box: $('#box'), boxImg: $('#boxImg'), boxInner: $('#boxInner'), roundTag: $('#roundTag'),
    answerInput: $('#answerInput'), scoreRecord: $('#scoreRecord'),
    againBtn: $('#againBtn'), backBtn: $('#backBtn'),
  });

  store.load();
  const p = store.data.prefs;
  if (CONFIG.rememberTheme && (p.theme === 'adult' || p.theme === 'kid')) state.theme = p.theme;
  if (p.modality === 'normal' || p.modality === 'pos') state.modality = p.modality;
  if (p.level && levelsOf().some((l) => l.id === p.level)) state.level = p.level;

  ART_ADULT.applyAdultTextures();
  applyTheme();
  selectModality(state.modality);

  // interruptor Criança | Adulto
  els.toggle.addEventListener('click', onToggleClick);
  els.toggle.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { setTheme('kid'); e.preventDefault(); }
    if (e.key === 'ArrowRight') { setTheme('adult'); e.preventDefault(); }
  });

  // abas (modalidades) com setas do teclado
  document.querySelectorAll('.tab').forEach((tab) => tab.addEventListener('click', () => selectModality(tab.dataset.modality)));
  $('#modalityTabs').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const next = state.modality === 'normal' ? 'pos' : 'normal';
    selectModality(next);
    $('#tab-' + next).focus();
    e.preventDefault();
  });

  // dificuldades
  els.levels.addEventListener('click', (e) => {
    const b = e.target.closest('.level');
    if (b) selectLevel(b.dataset.level);
  });
  els.levels.addEventListener('keydown', (e) => {
    const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (!(e.key in keys)) return;
    const ids = levelsOf().map((l) => l.id);
    const i = ids.indexOf(state.level);
    selectLevel(ids[(i + keys[e.key] + ids.length) % ids.length], { focus: true });
    e.preventDefault();
  });

  // rodada
  els.startBtn.addEventListener('click', startRound);
  $('#leaveRound').addEventListener('click', leaveToHome);
  $('#checkBtn').addEventListener('click', submitAnswers);
  els.answerInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); submitAnswers(); }
  });
  els.againBtn.addEventListener('click', startRound);
  els.backBtn.addEventListener('click', leaveToHome);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !els.round.hidden) leaveToHome();
  });
}

document.addEventListener('DOMContentLoaded', init);
