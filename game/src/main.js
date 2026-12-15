// Second Look — spot the difference, proofreader style.
//
// Two nearly identical pictures sit side by side on a paper desk.
// Every difference you find gets circled in red pencil on BOTH
// pictures, the way an editor marks a proof. The cursor ring mirrors
// across the two panels so your eye can compare the same spot in
// both, which is the whole trick of the genre made visible.
//
// Click either picture to mark. Wrong marks cost four seconds.
// Hints pulse one unfound difference and cost points. Four scenes,
// each with eight differences, a clock, and a star rating.

import { SCENES, PANEL_W, PANEL_H } from './scenes.js';

const W = 1280;
const H = 760;
const PANEL_Y = 96;
const LEFT_X = 28;
const RIGHT_X = 672;

const INK = '#26324a';
const CREAM = '#f6ecd8';
const DESK = '#ece2cf';
const DESK_DARK = '#ddd0b4';
const CORAL = '#d95d39';
const PENCIL = '#c0392b';
const MUSTARD = '#e9b44c';
const TEAL = '#2e7d74';
const MUTED = '#7a6f57';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

// --- persistent bests (stars + score per scene) ------------------------

function loadBests() {
  try { return JSON.parse(localStorage.getItem('second-look-bests') || '{}'); }
  catch { return {}; }
}
function saveBest(id, stars, score) {
  const bests = loadBests();
  const prev = bests[id] || { stars: 0, score: 0 };
  bests[id] = { stars: Math.max(prev.stars, stars), score: Math.max(prev.score, score) };
  try { localStorage.setItem('second-look-bests', JSON.stringify(bests)); } catch { /* private mode */ }
}

// --- sound: small procedural pencil-and-paper noises -------------------

let audio = null;
let muted = false;
function ensureAudio() {
  if (!audio) {
    try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { audio = null; }
  }
  if (audio && audio.state === 'suspended') audio.resume();
}
function tone(freq, dur, type, gain, when) {
  if (!audio || muted) return;
  const t0 = audio.currentTime + (when || 0);
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(gain || 0.08, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(audio.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function scribble() {
  // a short burst of filtered noise: pencil circling on paper
  if (!audio || muted) return;
  const dur = 0.22;
  const buffer = audio.createBuffer(1, audio.sampleRate * dur, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = audio.createBufferSource();
  src.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = 2600; filter.Q.value = 0.8;
  const amp = audio.createGain(); amp.gain.value = 0.16;
  src.connect(filter).connect(amp).connect(audio.destination);
  src.start();
}
const sfx = {
  find() { scribble(); tone(880, 0.14, 'sine', 0.06, 0.05); tone(1318, 0.2, 'sine', 0.05, 0.13); },
  wrong() { tone(160, 0.18, 'triangle', 0.1); tone(118, 0.22, 'triangle', 0.08, 0.03); },
  hint() { tone(660, 0.12, 'sine', 0.05); tone(990, 0.16, 'sine', 0.045, 0.1); },
  click() { tone(520, 0.06, 'triangle', 0.05); },
  tick() { tone(1180, 0.05, 'square', 0.025); },
  complete() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'sine', 0.07, i * 0.11)); },
  timeout() { [392, 330, 262].forEach((f, i) => tone(f, 0.32, 'triangle', 0.08, i * 0.16)); },
};

// --- game state ---------------------------------------------------------

const game = {
  screen: 'menu',          // menu | playing | paused | complete | timeout | campaign
  sceneIndex: 0,
  found: new Set(),
  timeLeft: 0,
  score: 0,                // this scene
  totalScore: 0,           // this run through the scenes
  mistakes: 0,
  streak: 0,
  hintsLeft: 3,
  hintIndex: -1,
  hintUntil: 0,
  mouse: null,             // {x, y} in panel space, whichever panel is hovered
  mouseSide: 0,
  keyCursor: { x: PANEL_W / 2, y: PANEL_H / 2, side: 0, active: false },
  marks: [],               // floating feedback: {x, y, text, color, born, kind}
  wrongAt: null,           // {x, y, side, born}
  shakeUntil: 0,
  lastTickSecond: -1,
  startedAt: 0,
  finishedIn: 0,
  stars: 0,
  buttons: [],             // rebuilt each frame: {id, x, y, w, h, label}
  message: '',
  messageUntil: 0,
};

function scene() { return SCENES[game.sceneIndex]; }

function startScene(index, keepTotal) {
  game.sceneIndex = index;
  game.screen = 'playing';
  game.found = new Set();
  game.timeLeft = scene().time;
  game.score = 0;
  if (!keepTotal) game.totalScore = 0;
  game.mistakes = 0;
  game.streak = 0;
  game.hintsLeft = 3;
  game.hintIndex = -1;
  game.marks = [];
  game.wrongAt = null;
  game.lastTickSecond = -1;
  game.startedAt = performance.now();
  game.message = '';
  announce(scene().name + '. Find ' + scene().diffs.length + ' differences.');
}

function announce(s) { if (statusEl) statusEl.textContent = s; }

function say(text, seconds) {
  game.message = text;
  game.messageUntil = performance.now() + (seconds || 2.6) * 1000;
}

// Mark a point (panel space) as a claimed difference.
function markAt(x, y, side) {
  if (game.screen !== 'playing') return;
  const diffs = scene().diffs;
  let best = -1;
  let bestDist = Infinity;
  for (let i = 0; i < diffs.length; i++) {
    if (game.found.has(i)) continue;
    const d = Math.hypot(x - diffs[i].x, y - diffs[i].y);
    if (d <= diffs[i].r && d < bestDist) { best = i; bestDist = d; }
  }
  const now = performance.now();
  if (best >= 0) {
    game.found.add(best);
    game.streak += 1;
    const gained = 100 + Math.min(game.streak - 1, 5) * 20;
    game.score += gained;
    game.marks.push({ x: diffs[best].x, y: diffs[best].y - diffs[best].r - 8, text: '+' + gained, color: PENCIL, born: now });
    if (game.hintIndex === best) game.hintIndex = -1;
    sfx.find();
    const left = diffs.length - game.found.size;
    announce('Found: ' + diffs[best].label + '. ' + left + ' left.');
    if (left === 0) finishScene();
    else if (left === 1) say('One left. Take a second look.');
  } else {
    // Already-found spots are not punished; only fresh misses are.
    const already = diffs.some((d, i) => game.found.has(i) && Math.hypot(x - d.x, y - d.y) <= d.r);
    if (already) return;
    game.mistakes += 1;
    game.streak = 0;
    game.timeLeft = Math.max(0, game.timeLeft - 4);
    game.wrongAt = { x, y, side, born: now };
    game.shakeUntil = now + 260;
    game.marks.push({ x, y: y - 26, text: '-4s', color: INK, born: now });
    sfx.wrong();
    announce('Not a difference. Four seconds lost.');
    if (game.timeLeft <= 0) timeOut();
  }
}

function useHint() {
  if (game.screen !== 'playing') return;
  const unfound = scene().diffs.map((d, i) => i).filter((i) => !game.found.has(i));
  if (!unfound.length) return;
  if (game.hintsLeft <= 0) { say('No hints left in this scene.'); return; }
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - 50);
  game.hintIndex = unfound[Math.floor(Math.random() * unfound.length)];
  game.hintUntil = performance.now() + 2800;
  sfx.hint();
  say('The pencil hovers somewhere… (-50)');
}

function finishScene() {
  const timeBonus = Math.round(game.timeLeft) * 5;
  game.score += timeBonus;
  game.totalScore += game.score;
  game.finishedIn = scene().time - game.timeLeft;
  game.stars = game.mistakes === 0 && game.timeLeft > scene().time * 0.35 ? 3
    : game.mistakes <= 3 ? 2 : 1;
  saveBest(scene().id, game.stars, game.score);
  game.screen = 'complete';
  sfx.complete();
  announce(scene().name + ' complete. Score ' + game.score + '.');
}

function timeOut() {
  game.screen = 'timeout';
  sfx.timeout();
  announce('Out of time. The missed differences are shown dashed.');
}

// --- drawing ------------------------------------------------------------

function rect(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
function circ(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
function rrect(x, y, w, h, r, c) {
  g.fillStyle = c; g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
  g.closePath(); g.fill();
}
function text(s, x, y, size, c, align, weight, font) {
  g.fillStyle = c;
  g.font = (weight || '600') + ' ' + size + 'px ' + (font || 'Georgia, "Times New Roman", serif');
  g.textAlign = align || 'left'; g.textBaseline = 'middle';
  g.fillText(s, x, y);
}
function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

// A hand-drawn pencil circle: two slightly offset, wobbling strokes.
function pencilCircle(x, y, r, seed, alpha) {
  g.save();
  g.globalAlpha = alpha == null ? 1 : alpha;
  for (const [dr, w, a] of [[0, 3.6, 0.95], [3.5, 2.2, 0.55]]) {
    g.strokeStyle = PENCIL; g.lineWidth = w; g.lineCap = 'round';
    g.globalAlpha = (alpha == null ? 1 : alpha) * a;
    g.beginPath();
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2 - 0.5;
      const wob = Math.sin(t * 3 + seed) * 1.8 + Math.sin(t * 7 + seed * 2) * 1.1;
      const px = x + Math.cos(t) * (r + dr + wob);
      const py = y + Math.sin(t) * (r * 0.92 + dr + wob);
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
  }
  g.restore();
}

function drawPanel(side, t, now) {
  const x0 = side === 0 ? LEFT_X : RIGHT_X;
  const shake = now < game.shakeUntil && game.wrongAt && game.wrongAt.side === side
    ? Math.sin(now / 18) * 3 : 0;
  // paper sheet with a soft shadow and a caption strip
  rect(x0 + 5 + shake, PANEL_Y + 7, PANEL_W, PANEL_H + 34, 'rgba(90,70,40,0.22)');
  rect(x0 + shake, PANEL_Y, PANEL_W, PANEL_H + 34, '#fbf5e6');
  g.save();
  g.beginPath(); g.rect(x0 + shake, PANEL_Y, PANEL_W, PANEL_H); g.clip();
  g.translate(x0 + shake, PANEL_Y);
  scene().draw(g, side === 1, t);
  // found differences, circled on both sheets
  for (const i of game.found) {
    const d = scene().diffs[i];
    pencilCircle(d.x, d.y, d.r * 0.82, i * 1.7 + 1);
  }
  // on timeout, show what was missed as dashed grey circles
  if (game.screen === 'timeout') {
    scene().diffs.forEach((d, i) => {
      if (game.found.has(i)) return;
      g.save();
      g.strokeStyle = 'rgba(38,50,74,0.75)'; g.lineWidth = 2.6;
      g.setLineDash([7, 6]);
      g.beginPath(); g.arc(d.x, d.y, d.r * 0.82, 0, Math.PI * 2); g.stroke();
      g.restore();
    });
  }
  // hint pulse
  if (game.hintIndex >= 0 && now < game.hintUntil && game.screen === 'playing') {
    const d = scene().diffs[game.hintIndex];
    const pulse = 0.5 + 0.5 * Math.sin(now / 160);
    g.save();
    g.strokeStyle = 'rgba(192,57,43,' + (0.35 + pulse * 0.5) + ')';
    g.lineWidth = 3;
    g.setLineDash([4, 7]);
    g.beginPath(); g.arc(d.x, d.y, d.r + 14 + pulse * 8, 0, Math.PI * 2); g.stroke();
    g.restore();
  }
  // wrong-mark X
  if (game.wrongAt && game.wrongAt.side === side && now - game.wrongAt.born < 700) {
    const { x, y } = game.wrongAt;
    const a = 1 - (now - game.wrongAt.born) / 700;
    g.save(); g.globalAlpha = a;
    g.strokeStyle = PENCIL; g.lineWidth = 4.4; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - 13, y - 13); g.lineTo(x + 13, y + 13);
    g.moveTo(x + 13, y - 13); g.lineTo(x - 13, y + 13);
    g.stroke(); g.restore();
  }
  // mirrored cursor rings: the same spot, ringed on both sheets
  if (game.screen === 'playing') {
    const cursor = game.keyCursor.active
      ? { x: game.keyCursor.x, y: game.keyCursor.y }
      : game.mouse;
    if (cursor) {
      const mine = game.keyCursor.active ? side === game.keyCursor.side : side === game.mouseSide;
      g.save();
      g.strokeStyle = mine ? 'rgba(38,50,74,0.9)' : 'rgba(192,57,43,0.85)';
      g.lineWidth = mine ? 2.4 : 2.8;
      g.beginPath(); g.arc(cursor.x, cursor.y, 17, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(cursor.x - 24, cursor.y); g.lineTo(cursor.x - 10, cursor.y);
      g.moveTo(cursor.x + 10, cursor.y); g.lineTo(cursor.x + 24, cursor.y);
      g.moveTo(cursor.x, cursor.y - 24); g.lineTo(cursor.x, cursor.y - 10);
      g.moveTo(cursor.x, cursor.y + 10); g.lineTo(cursor.x, cursor.y + 24);
      g.stroke(); g.restore();
    }
  }
  // floating score text (left sheet only, so it reads once)
  if (side === 0) {
    for (const m of game.marks) {
      const age = (now - m.born) / 1300;
      if (age > 1) continue;
      g.save(); g.globalAlpha = 1 - age;
      text(m.text, m.x, m.y - age * 26, 21, m.color, 'center', '700');
      g.restore();
    }
  }
  g.restore();
  // caption under the picture, like a plate in a book
  text(side === 0 ? 'the original' : 'the copy', x0 + shake + PANEL_W / 2,
       PANEL_Y + PANEL_H + 17, 15, MUTED, 'center', 'italic 600');
  g.strokeStyle = 'rgba(90,70,40,0.35)'; g.lineWidth = 1.4;
  g.strokeRect(x0 + shake + 0.7, PANEL_Y + 0.7, PANEL_W - 1.4, PANEL_H + 32.6);
}

function button(id, x, y, w, h, label, key, primary) {
  rrect(x, y, w, h, 9, primary ? INK : '#fbf5e6');
  g.strokeStyle = primary ? INK : 'rgba(90,70,40,0.45)'; g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x + 9, y); g.arcTo(x + w, y, x + w, y + h, 9); g.arcTo(x + w, y + h, x, y + h, 9);
  g.arcTo(x, y + h, x, y, 9); g.arcTo(x, y, x + w, y, 9); g.closePath(); g.stroke();
  text(label, x + w / 2 - (key ? 12 : 0), y + h / 2 + 1, 16.5, primary ? CREAM : INK, 'center', '700');
  if (key) {
    const kx = x + w - 30;
    rrect(kx, y + h / 2 - 11, 22, 22, 5, primary ? 'rgba(246,236,216,0.18)' : DESK);
    text(key, kx + 11, y + h / 2 + 1, 13, primary ? CREAM : MUTED, 'center', '700',
         'ui-monospace, Menlo, monospace');
  }
  game.buttons.push({ id, x, y, w, h });
}

function drawHeader(now) {
  text('Second Look', 28, 34, 30, INK, 'left', '700');
  // red pencil underline, the signature mark
  g.strokeStyle = PENCIL; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(30, 54); g.quadraticCurveTo(110, 58, 196, 53); g.stroke();
  const sc = scene();
  text('Scene ' + (game.sceneIndex + 1) + ' of ' + SCENES.length + ' — ' + sc.name,
       224, 36, 19, INK, 'left', '600');
  text(sc.sub, 224, 60, 14.5, MUTED, 'left', 'italic 600');
  // clock and score, right-aligned figures
  const low = game.timeLeft <= 20 && game.screen === 'playing';
  text(fmtTime(game.timeLeft), 1252, 32, 30, low ? PENCIL : INK, 'right', '700',
       'ui-monospace, Menlo, monospace');
  text('on the clock', 1252, 58, 13, MUTED, 'right', '600');
  text(String(game.score), 1108, 32, 30, INK, 'right', '700',
       'ui-monospace, Menlo, monospace');
  text('score', 1108, 58, 13, MUTED, 'right', '600');
  if (game.streak >= 2 && game.screen === 'playing') {
    text('streak ×' + game.streak, 1004, 36, 16, CORAL, 'right', '700');
  }
}

function drawSpine() {
  // the gutter between the sheets carries the remaining count
  const cx = (LEFT_X + PANEL_W + RIGHT_X) / 2;
  const total = scene().diffs.length;
  const left = total - game.found.size;
  circ(cx, PANEL_Y + 58, 27, INK);
  text(String(left), cx, PANEL_Y + 59, 26, CREAM, 'center', '700');
  text('left', cx, PANEL_Y + 100, 13.5, MUTED, 'center', 'italic 600');
  for (let i = 0; i < total; i++) {
    const y = PANEL_Y + 140 + i * 34;
    if (i < game.found.size) {
      circ(cx, y, 8, PENCIL);
      g.strokeStyle = CREAM; g.lineWidth = 2.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - 4, y); g.lineTo(cx - 1, y + 3.4); g.lineTo(cx + 4.4, y - 3.6); g.stroke();
    } else {
      g.strokeStyle = 'rgba(90,70,40,0.5)'; g.lineWidth = 2;
      g.beginPath(); g.arc(cx, y, 8, 0, Math.PI * 2); g.stroke();
    }
  }
  text(game.found.size + '/' + total, cx, PANEL_Y + 140 + total * 34 + 4,
       16, INK, 'center', '700');
  text('found', cx, PANEL_Y + 140 + total * 34 + 24, 13, MUTED, 'center', 'italic 600');
}

function drawFooter(now) {
  const y = 648;
  // found list, in the order uncovered
  text('Circled so far', 28, y + 4, 14, MUTED, 'left', 'italic 600');
  const labels = [...game.found].map((i) => scene().diffs[i].label);
  if (!labels.length) {
    text('nothing yet — click a difference on either picture', 28, y + 30, 16, INK, 'left', '600');
  } else {
    let lx = 28;
    let ly = y + 30;
    for (const label of labels) {
      g.font = '600 15px Georgia, serif';
      const w = g.measureText(label).width + 30;
      if (lx + w > 760) { lx = 28; ly += 34; }
      rrect(lx, ly - 14, w, 28, 14, '#fbf5e6');
      g.strokeStyle = 'rgba(192,57,43,0.55)'; g.lineWidth = 1.6;
      g.beginPath(); g.arc(lx + 15, ly, 6.5, 0, Math.PI * 2); g.stroke();
      text(label, lx + 27, ly + 1, 15, INK, 'left', '600');
      lx += w + 10;
    }
  }
  // controls
  const by = y - 6;
  button('hint', 792, by, 158, 44, 'Hint ×' + game.hintsLeft, 'H', false);
  button('pause', 962, by, 128, 44, game.screen === 'paused' ? 'Resume' : 'Pause', 'P', false);
  button('restart', 1102, by, 150, 44, 'Restart', 'R', false);
  button('menu', 1102, by + 54, 150, 40, 'All scenes', null, false);
  const help = game.message && now < game.messageUntil
    ? game.message
    : 'Click either picture · wrong marks cost 4 seconds · arrows + Enter mark by keyboard · Tab switches sheet · M ' + (muted ? 'unmutes' : 'mutes');
  text(help, 28, 736, 14.5, game.message && now < game.messageUntil ? PENCIL : MUTED, 'left', '600');
}

function drawMenu(t) {
  text('Second Look', W / 2, 86, 64, INK, 'center', '700');
  g.strokeStyle = PENCIL; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(W / 2 - 196, 122); g.quadraticCurveTo(W / 2, 130, W / 2 + 196, 121); g.stroke();
  text('Four pictures, each printed twice. Eight differences hide in every copy —',
       W / 2, 156, 19, INK, 'center', '600');
  text('circle them in red pencil before the clock runs out.',
       W / 2, 182, 19, INK, 'center', '600');
  const bests = loadBests();
  SCENES.forEach((sc, i) => {
    const x = 40 + i * 308;
    const y = 222;
    const w = 284;
    rect(x + 4, y + 6, w, 392, 'rgba(90,70,40,0.2)');
    rect(x, y, w, 392, '#fbf5e6');
    g.save();
    g.beginPath(); g.rect(x + 12, y + 12, w - 24, 224); g.clip();
    g.translate(x + 12, y + 12);
    g.scale((w - 24) / PANEL_W, 224 / PANEL_H);
    sc.draw(g, false, t);
    g.restore();
    g.strokeStyle = 'rgba(90,70,40,0.35)'; g.lineWidth = 1.4;
    g.strokeRect(x + 0.7, y + 0.7, w - 1.4, 390.6);
    text((i + 1) + '. ' + sc.name, x + w / 2, y + 262, 19, INK, 'center', '700');
    text(sc.sub, x + w / 2, y + 288, 14.5, MUTED, 'center', 'italic 600');
    text(sc.diffs.length + ' differences · ' + fmtTime(sc.time) + ' on the clock',
         x + w / 2, y + 316, 14.5, INK, 'center', '600');
    const best = bests[sc.id];
    if (best && best.stars) {
      for (let sIdx = 0; sIdx < 3; sIdx++) {
        star(x + w / 2 - 34 + sIdx * 34, y + 348, 13, sIdx < best.stars ? MUSTARD : DESK_DARK);
      }
    } else {
      text('not circled yet', x + w / 2, y + 348, 14, MUTED, 'center', 'italic 600');
    }
    game.buttons.push({ id: 'scene:' + i, x, y, w, h: 392 });
  });
  text('Click a scene to begin · the ring mirrors across both pictures, so compare the same spot twice',
       W / 2, 656, 16, MUTED, 'center', '600');
  text('Wrong marks cost 4 seconds · hints pulse one difference for 50 points · keyboard: arrows, Enter, H, P, M',
       W / 2, 684, 16, MUTED, 'center', '600');
}

function star(x, y, r, c) {
  g.fillStyle = c;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.closePath(); g.fill();
}

function overlayCard(title, lines) {
  rect(0, 0, W, H, 'rgba(38,50,74,0.42)');
  const w = 560;
  const h = 356;
  const x = (W - w) / 2;
  const y = (H - h) / 2 - 12;
  rect(x + 6, y + 8, w, h, 'rgba(38,50,74,0.35)');
  rect(x, y, w, h, '#fbf5e6');
  g.strokeStyle = 'rgba(90,70,40,0.4)'; g.lineWidth = 1.6;
  g.strokeRect(x + 0.8, y + 0.8, w - 1.6, h - 1.6);
  text(title, W / 2, y + 58, 36, INK, 'center', '700');
  g.strokeStyle = PENCIL; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(W / 2 - 120, y + 84); g.quadraticCurveTo(W / 2, y + 90, W / 2 + 120, y + 83); g.stroke();
  lines.forEach((ln, i) => {
    text(ln, W / 2, y + 124 + i * 30, 18, INK, 'center', '600');
  });
  return { x, y, w, h };
}

function drawComplete() {
  const last = game.sceneIndex === SCENES.length - 1;
  const card = overlayCard(scene().name + ' — circled', [
    'All ' + scene().diffs.length + ' differences found in ' + fmtTime(game.finishedIn) +
      ' with ' + game.mistakes + (game.mistakes === 1 ? ' wrong mark' : ' wrong marks'),
    'Scene score ' + game.score + ' · running total ' + game.totalScore,
  ]);
  for (let i = 0; i < 3; i++) {
    star(W / 2 - 52 + i * 52, card.y + 216, 24, i < game.stars ? MUSTARD : DESK_DARK);
  }
  if (last) {
    button('campaign', W / 2 - 250, card.y + 262, 240, 50, 'Finish the set', null, true);
  } else {
    button('next', W / 2 - 250, card.y + 262, 240, 50, 'Next scene', null, true);
  }
  button('menu', W / 2 + 10, card.y + 262, 240, 50, 'All scenes', null, false);
}

function drawTimeout() {
  const left = scene().diffs.length - game.found.size;
  const card = overlayCard('The ink dried', [
    'You circled ' + game.found.size + ' of ' + scene().diffs.length +
      ' — the ' + left + ' you missed are dashed on both sheets.',
    'Take a look, then try the scene again.',
  ]);
  button('restart', W / 2 - 250, card.y + 262, 240, 50, 'Try again', 'R', true);
  button('menu', W / 2 + 10, card.y + 262, 240, 50, 'All scenes', null, false);
}

function drawCampaign() {
  const bests = loadBests();
  const totalStars = SCENES.reduce((sum, sc) => sum + ((bests[sc.id] || {}).stars || 0), 0);
  const card = overlayCard('The set is proofed', [
    'All four pictures circled. Running total ' + game.totalScore + ' points.',
    'Best stars across the set: ' + totalStars + ' of ' + SCENES.length * 3 + '.',
    'A clean proof is a rare thing — go for three stars everywhere.',
  ]);
  for (let i = 0; i < 3; i++) star(W / 2 - 52 + i * 52, card.y + 226, 22, MUSTARD);
  button('restartAll', W / 2 - 250, card.y + 262, 240, 50, 'Play again', null, true);
  button('menu', W / 2 + 10, card.y + 262, 240, 50, 'All scenes', null, false);
}

function drawPaused() {
  const card = overlayCard('Paused', [
    scene().name + ' — ' + game.found.size + ' of ' + scene().diffs.length + ' circled, ' +
      fmtTime(game.timeLeft) + ' left on the clock.',
    'The pictures are covered while you rest your eyes.',
  ]);
  button('pause', W / 2 - 250, card.y + 262, 240, 50, 'Resume', 'P', true);
  button('menu', W / 2 + 10, card.y + 262, 240, 50, 'All scenes', null, false);
}

function draw(now) {
  game.buttons = [];
  const t = shot ? 1.2 : now / 1000;
  rect(0, 0, W, H, DESK);
  // desk edge: a darker band and a red pencil resting at the bottom
  rect(0, H - 14, W, 14, DESK_DARK);
  if (game.screen === 'menu') {
    drawMenu(t);
    return;
  }
  drawHeader(now);
  drawPanel(0, t, now);
  drawPanel(1, t, now);
  drawSpine();
  drawFooter(now);
  if (game.screen === 'paused') {
    // cover the pictures so pausing is not a free look
    rect(LEFT_X, PANEL_Y, PANEL_W, PANEL_H, DESK_DARK);
    rect(RIGHT_X, PANEL_Y, PANEL_W, PANEL_H, DESK_DARK);
    text('covered', LEFT_X + PANEL_W / 2, PANEL_Y + PANEL_H / 2, 22, MUTED, 'center', 'italic 600');
    text('covered', RIGHT_X + PANEL_W / 2, PANEL_Y + PANEL_H / 2, 22, MUTED, 'center', 'italic 600');
    drawPaused();
  } else if (game.screen === 'complete') drawComplete();
  else if (game.screen === 'timeout') drawTimeout();
  else if (game.screen === 'campaign') drawCampaign();
}

// --- input ---------------------------------------------------------------

let view = { scale: 1, ox: 0, oy: 0 };
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  view.scale = Math.min(canvas.width / W, canvas.height / H);
  view.ox = (canvas.width - W * view.scale) / 2;
  view.oy = (canvas.height - H * view.scale) / 2;
}
addEventListener('resize', resize);
resize();

function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  const px = (ev.clientX - r.left) * (canvas.width / r.width);
  const py = (ev.clientY - r.top) * (canvas.height / r.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}

function panelPoint(p) {
  for (const [side, x0] of [[0, LEFT_X], [1, RIGHT_X]]) {
    if (p.x >= x0 && p.x <= x0 + PANEL_W && p.y >= PANEL_Y && p.y <= PANEL_Y + PANEL_H) {
      return { x: p.x - x0, y: p.y - PANEL_Y, side };
    }
  }
  return null;
}

function pressButton(id) {
  ensureAudio();
  if (id.startsWith('scene:')) { sfx.click(); startScene(Number(id.slice(6)), false); }
  else if (id === 'hint') useHint();
  else if (id === 'pause') togglePause();
  else if (id === 'restart') { sfx.click(); startScene(game.sceneIndex, true); }
  else if (id === 'next') { sfx.click(); startScene(game.sceneIndex + 1, true); }
  else if (id === 'campaign') { game.screen = 'campaign'; sfx.complete(); }
  else if (id === 'restartAll') { sfx.click(); startScene(0, false); }
  else if (id === 'menu') { sfx.click(); game.screen = 'menu'; }
}

function togglePause() {
  if (game.screen === 'playing') { game.screen = 'paused'; sfx.click(); }
  else if (game.screen === 'paused') { game.screen = 'playing'; sfx.click(); }
}

canvas.addEventListener('pointermove', (ev) => {
  const p = toGame(ev);
  const hit = panelPoint(p);
  game.mouse = hit ? { x: hit.x, y: hit.y } : null;
  if (hit) game.mouseSide = hit.side;
  if (hit) game.keyCursor.active = false;
});
canvas.addEventListener('pointerdown', (ev) => {
  ensureAudio();
  const p = toGame(ev);
  for (let i = game.buttons.length - 1; i >= 0; i--) {
    const b = game.buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      pressButton(b.id);
      return;
    }
  }
  const hit = panelPoint(p);
  if (hit && game.screen === 'playing') markAt(hit.x, hit.y, hit.side);
});

addEventListener('keydown', (ev) => {
  const k = ev.key;
  if (k === 'Tab' && game.screen === 'playing') {
    ev.preventDefault();
    game.keyCursor.active = true;
    game.keyCursor.side = 1 - game.keyCursor.side;
    return;
  }
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(k)) ev.preventDefault();
  ensureAudio();
  if (k === 'm' || k === 'M') { muted = !muted; say(muted ? 'Sound off.' : 'Sound on.'); return; }
  if (game.screen === 'menu') {
    if (k >= '1' && k <= String(SCENES.length)) startScene(Number(k) - 1, false);
    if (k === 'Enter' || k === ' ') startScene(0, false);
    return;
  }
  if (k === 'p' || k === 'P' || k === 'Escape') { togglePause(); return; }
  if (k === 'r' || k === 'R') { startScene(game.sceneIndex, true); return; }
  if (game.screen !== 'playing') {
    if (k === 'Enter' || k === ' ') {
      if (game.screen === 'complete') pressButton(game.sceneIndex === SCENES.length - 1 ? 'campaign' : 'next');
      else if (game.screen === 'timeout') pressButton('restart');
      else if (game.screen === 'campaign') pressButton('menu');
    }
    return;
  }
  if (k === 'h' || k === 'H') { useHint(); return; }
  const step = ev.shiftKey ? 26 : 11;
  const cur = game.keyCursor;
  if (k === 'ArrowLeft' || k === 'a') { cur.active = true; cur.x = Math.max(0, cur.x - step); }
  else if (k === 'ArrowRight' || k === 'd') { cur.active = true; cur.x = Math.min(PANEL_W, cur.x + step); }
  else if (k === 'ArrowUp' || k === 'w') { cur.active = true; cur.y = Math.max(0, cur.y - step); }
  else if (k === 'ArrowDown' || k === 's') { cur.active = true; cur.y = Math.min(PANEL_H, cur.y + step); }
  else if (k === 'Enter' || k === ' ') { cur.active = true; markAt(cur.x, cur.y, cur.side); }
});

// --- main loop -------------------------------------------------------------

let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  if (game.screen === 'playing' && !shot) {
    game.timeLeft -= dt;
    const whole = Math.ceil(game.timeLeft);
    if (whole <= 10 && whole >= 1 && whole !== game.lastTickSecond) {
      game.lastTickSecond = whole;
      sfx.tick();
    }
    if (game.timeLeft <= 0) { game.timeLeft = 0; timeOut(); }
  }
  game.marks = game.marks.filter((m) => now - m.born < 1400);
  g.setTransform(1, 0, 0, 1, 0, 0);
  rect(0, 0, canvas.width, canvas.height, DESK_DARK);
  g.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  draw(now);
  requestAnimationFrame(frame);
}

// --- deterministic screenshot states ---------------------------------------
// ?shot=play|title|platform|complete — used for the entry screenshots
// and the headless smoke test. Timers freeze in shot mode.

if (shot === 'title') {
  game.screen = 'menu';
} else if (shot === 'platform') {
  startScene(2, false);
  game.found = new Set([0, 5]);
  game.score = 220; game.timeLeft = 132; game.streak = 2;
  game.mouse = { x: 410, y: 246 }; game.mouseSide = 0;
} else if (shot === 'complete') {
  startScene(1, false);
  game.found = new Set(SCENES[1].diffs.map((d, i) => i));
  game.score = 1185; game.totalScore = 1185; game.stars = 3;
  game.mistakes = 0; game.finishedIn = 74; game.timeLeft = 91;
  game.screen = 'complete';
} else if (shot === 'play') {
  startScene(0, false);
  game.found = new Set([0, 3, 6]);
  game.score = 340; game.timeLeft = 107; game.streak = 3;
  game.mouse = { x: 222, y: 92 }; game.mouseSide = 0;
}

requestAnimationFrame(frame);

// Exposed for the headless smoke test: drive marks without a mouse.
window.__secondLook = { game, startScene, markAt, useHint, SCENES };
