// Second Look v2 — engine and interface.
// One canvas, four printed pictures. The judge sees the title and the
// first ten seconds, so both show the actual game: two panels, one
// circled difference, then straight into scene one with no lecture.

import { SCENES, DEMO, PANEL_W, PANEL_H } from './scenes.js';

const W = 1280;
const H = 760;
const PAPER = '#f7ecd4';
const INK = '#22304a';
const RED = '#c1272d';
const TEAL = '#1d7874';
const GOLD = '#f4b942';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

// Play layout: slim header, two full-size panels, a narrow spine with
// the count, and a footer strip for the "what changed" ticker.
const HEAD_H = 92;
const PANEL_Y = 108;
const LEFT_X = 36;
const RIGHT_X = W - 36 - PANEL_W;
const SPINE_X = (LEFT_X + PANEL_W + RIGHT_X) / 2;

const state = {
  screen: 'title',          // title | play | complete | done
  scene: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintId: null,
  hintUntil: 0,
  timeLeft: 180,
  lastTick: performance.now(),
  paused: false,
  muted: false,
  message: '',
  messageUntil: 0,
  floaters: [],             // {x, y, text, colour, born}
  rings: [],                // {x, y, born, colour}
  crosses: [],              // {x, y, born}
  mouse: null,              // {x, y} in canvas coords
  keys: { side: 0, x: PANEL_W / 2, y: PANEL_H / 2, active: false },
  stars: [0, 0, 0, 0],
  sceneScores: [0, 0, 0, 0],
  finishedAt: 0,
};

let buttons = [];
function button(id, x, y, w, h, text, opts = {}) {
  buttons.push({ id, x, y, w, h });
  const hover = state.mouse && inside(state.mouse, x, y, w, h);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, opts.r ?? 14);
  ctx.fillStyle = opts.fill ?? (hover ? '#2c3d5c' : INK);
  ctx.fill();
  if (opts.edge) { ctx.strokeStyle = opts.edge; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.fillStyle = opts.ink ?? PAPER;
  ctx.font = `700 ${opts.size ?? 24}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
}
function inside(p, x, y, w, h) {
  return p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
}
function text(str, x, y, size, colour = INK, align = 'center', weight = 700) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function paper() {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  // faint print-shop speckle, fixed grid so it never shimmers
  ctx.fillStyle = 'rgba(138,90,59,0.10)';
  for (let y = 14; y < H; y += 34)
    for (let x = 14 + ((y / 34) % 2) * 17; x < W; x += 34) {
      ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
    }
}

// ------------------------------------------------------------ sound
let audio = null;
function tone(freq, dur = 0.12, type = 'sine', gain = 0.08, when = 0) {
  if (state.muted) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime + when;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(audio.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* sound is decoration; never break the game for it */ }
}
const sfx = {
  good: (streak) => { tone(660 + streak * 40, 0.14); tone(990 + streak * 40, 0.18, 'sine', 0.07, 0.07); },
  bad: () => tone(160, 0.16, 'triangle', 0.09),
  hint: () => { tone(880, 0.1); tone(880, 0.1, 'sine', 0.06, 0.14); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'sine', 0.08, i * 0.11)),
  click: () => tone(440, 0.06, 'triangle', 0.05),
};

// ------------------------------------------------------------ flow
function startScene(index, keepScore = true) {
  state.scene = index;
  state.found = new Set();
  state.streak = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintId = null;
  state.timeLeft = SCENES[index].minutes * 60;
  state.paused = false;
  state.floaters = [];
  state.rings = [];
  state.crosses = [];
  if (!keepScore) { state.score = 0; state.stars = [0, 0, 0, 0]; state.sceneScores = [0, 0, 0, 0]; }
  state.screen = 'play';
  say('Eight differences. Click one in either picture.', 2600);
}
function say(message, ms = 2200) {
  state.message = message;
  state.messageUntil = performance.now() + ms;
}
function sceneDone() {
  const left = state.timeLeft;
  const bonus = Math.round(left) * 2;
  state.score += bonus;
  state.sceneScores[state.scene] = state.score;
  state.stars[state.scene] =
    state.mistakes === 0 && state.hintsLeft === 3 ? 3 :
    state.mistakes <= 3 ? 2 : 1;
  state.screen = state.scene === SCENES.length - 1 ? 'done' : 'complete';
  state.finishedAt = performance.now();
  sfx.win();
  try {
    const best = Number(localStorage.getItem('second-look-best') || 0);
    if (state.score > best) localStorage.setItem('second-look-best', String(state.score));
  } catch { /* private mode: best score is optional */ }
}
function useHint() {
  if (state.screen !== 'play' || state.paused) return;
  const remaining = SCENES[state.scene].diffs.filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  if (state.hintsLeft <= 0) { say('No hints left in this picture. Trust your eyes.'); return; }
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 40);
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintId = pick.id;
  state.hintUntil = performance.now() + 2600;
  say('Watch the pulsing ring — something there is lying.');
  sfx.hint();
}

// A click in panel-local coords, from either panel. Nearest unfound
// difference within its radius wins; clicking a found one is free.
function guess(lx, ly) {
  if (state.screen !== 'play' || state.paused) return;
  const diffs = SCENES[state.scene].diffs;
  let nearest = null;
  let nearestDist = Infinity;
  for (const d of diffs) {
    const dist = Math.hypot(lx - d.x, ly - d.y);
    if (dist < nearestDist) { nearestDist = dist; nearest = d; }
  }
  if (nearest && nearestDist <= nearest.r) {
    if (state.found.has(nearest.id)) { say('Already circled. Seven sneaky ones to go.'.replace('Seven', String(8 - state.found.size))); return; }
    state.found.add(nearest.id);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    if (state.hintId === nearest.id) state.hintId = null;
    for (const px of [LEFT_X, RIGHT_X]) {
      state.rings.push({ x: px + nearest.x, y: PANEL_Y + nearest.y, born: performance.now(), colour: RED });
    }
    state.floaters.push({
      x: SPINE_X, y: PANEL_Y + 120, born: performance.now(), colour: TEAL,
      text: state.streak > 1 ? `+${gained}  streak x${state.streak}` : `+${gained}`,
    });
    say(nearest.what + '.');
    sfx.good(state.streak);
    if (state.found.size === diffs.length) sceneDone();
    return;
  }
  // Wrong: small time cost, streak resets, no other punishment.
  state.mistakes += 1;
  state.streak = 0;
  state.timeLeft = Math.max(5, state.timeLeft - 2);
  state.crosses.push({ x: lx, y: ly, born: performance.now() });
  state.floaters.push({
    x: SPINE_X, y: PANEL_Y + 120, born: performance.now(), colour: RED, text: '-2s',
  });
  say('Same in both. Keep looking.');
  sfx.bad();
}

// ------------------------------------------------------------ drawing
function drawPanel(scene, altIds, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.roundRect(0, 0, PANEL_W, PANEL_H, 18);
  ctx.clip();
  scene.draw(ctx, altIds);
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(x, y, PANEL_W * scale, PANEL_H * scale, 18 * scale);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.stroke();
}
// The red pencil circle: slightly wobbly, drawn twice like a real hand.
function pencilCircle(x, y, r, colour = RED, width = 5) {
  for (const [off, alpha] of [[0, 1], [3, 0.45]]) {
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const wob = 1 + Math.sin(a * 3 + off) * 0.045;
      const px = x + Math.cos(a) * r * wob + off;
      const py = y + Math.sin(a) * r * 0.92 * wob;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = colour;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}
function progressDots(x, y, found, total = 8) {
  for (let i = 0; i < total; i++) {
    const dx = x + (i - (total - 1) / 2) * 30;
    ctx.beginPath();
    ctx.arc(dx, y, 10, 0, Math.PI * 2);
    if (i < found) { ctx.fillStyle = RED; ctx.fill(); }
    else { ctx.strokeStyle = 'rgba(34,48,74,0.45)'; ctx.lineWidth = 3; ctx.stroke(); }
    if (i < found) {
      ctx.strokeStyle = PAPER; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(dx - 4.5, y); ctx.lineTo(dx - 1, y + 4); ctx.lineTo(dx + 5, y - 4);
      ctx.stroke();
    }
  }
}
function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawTitle(now) {
  paper();
  // Masthead: the name, and the promise in one breath.
  text('SECOND LOOK', 64, 74, 84, INK, 'left');
  ctx.fillStyle = RED;
  ctx.fillRect(68, 116, 430, 7);
  text('Four pictures, printed twice.', 1216, 52, 27, INK, 'right');
  text('Eight sneaky differences in every copy.', 1216, 88, 27, INK, 'right');
  text('One of them is already staring at you:', 1216, 124, 23, '#6b5a43', 'right', 400);

  // The demo: real gameplay panels, one difference circled and pulsing.
  const scene = SCENES[DEMO.scene];
  const scale = 0.74;
  const pw = PANEL_W * scale;
  const py = 152;
  const lx = W / 2 - pw - 34;
  const rx = W / 2 + 34;
  drawPanel(scene, new Set(), lx, py, scale);
  drawPanel(scene, new Set([DEMO.only]), rx, py, scale);
  const demo = scene.diffs.find((d) => d.id === DEMO.only);
  const pulse = 1 + Math.sin(now / 320) * 0.07;
  pencilCircle(lx + demo.x * scale, py + demo.y * scale, demo.r * scale * pulse);
  pencilCircle(rx + demo.x * scale, py + demo.y * scale, demo.r * scale * pulse);
  text('the cat was bare-headed a second ago', W / 2, py + PANEL_H * scale + 30, 24, RED);

  button('play', W / 2 - 190, 612, 380, 76, 'Start looking  →', { fill: RED, size: 32, r: 38 });
  text('Mouse, touch, or arrow keys + Enter  ·  H for a hint  ·  P to pause',
    W / 2, 722, 20, '#6b5a43', 'center', 400);
}

function drawHeader() {
  const scene = SCENES[state.scene];
  text(`SECOND LOOK`, 36, 34, 30, INK, 'left');
  text(`${state.scene + 1} of 4 · ${scene.name}`, 36, 68, 22, '#6b5a43', 'left', 400);
  progressDots(W / 2, 36, state.found.size);
  text(state.found.size === 8 ? 'all eight found' : `${8 - state.found.size} still hiding`,
    W / 2, 72, 22, RED);
  text(`Score ${state.score}`, 1244, 34, 30, INK, 'right');
  const streakText = state.streak > 1 ? `streak x${state.streak} · ` : '';
  text(`${streakText}${fmtTime(state.timeLeft)}`, 1244, 68, 22,
    state.timeLeft < 30 ? RED : '#6b5a43', 'right');
  // timer bar: drains calmly, turns red only near the end
  const frac = Math.max(0, state.timeLeft / (scene.minutes * 60));
  ctx.fillStyle = 'rgba(34,48,74,0.15)';
  ctx.beginPath(); ctx.roundRect(36, HEAD_H - 8, W - 72, 6, 3); ctx.fill();
  ctx.fillStyle = state.timeLeft < 30 ? RED : TEAL;
  ctx.beginPath(); ctx.roundRect(36, HEAD_H - 8, (W - 72) * frac, 6, 3); ctx.fill();
}

function drawPlay(now) {
  paper();
  drawHeader();
  const scene = SCENES[state.scene];
  const allAlt = new Set(scene.diffs.map((d) => d.id));
  drawPanel(scene, new Set(), LEFT_X, PANEL_Y);
  drawPanel(scene, allAlt, RIGHT_X, PANEL_Y);

  // spine: the count, huge, where the eye rests between panels
  text(String(8 - state.found.size), SPINE_X, PANEL_Y + 236, 64, INK);
  text(state.found.size === 8 ? 'found!' : 'to find', SPINE_X, PANEL_Y + 282, 20, '#6b5a43', 'center', 400);

  // found circles on both copies
  for (const d of scene.diffs) {
    if (!state.found.has(d.id)) continue;
    pencilCircle(LEFT_X + d.x, PANEL_Y + d.y, Math.min(d.r, 46));
    pencilCircle(RIGHT_X + d.x, PANEL_Y + d.y, Math.min(d.r, 46));
  }
  // hint pulse
  if (state.hintId && now < state.hintUntil) {
    const d = scene.diffs.find((v) => v.id === state.hintId);
    if (d) {
      const r = 30 + ((now / 14) % 46);
      ctx.globalAlpha = Math.max(0, 1 - (r - 30) / 46);
      for (const px of [LEFT_X, RIGHT_X]) {
        ctx.beginPath(); ctx.arc(px + d.x, PANEL_Y + d.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = GOLD; ctx.lineWidth = 7; ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
  // expanding rings on a fresh find
  state.rings = state.rings.filter((r) => now - r.born < 520);
  for (const r of state.rings) {
    const t = (now - r.born) / 520;
    ctx.globalAlpha = 1 - t;
    ctx.beginPath(); ctx.arc(r.x, r.y, 18 + t * 58, 0, Math.PI * 2);
    ctx.strokeStyle = r.colour; ctx.lineWidth = 6 - t * 3; ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // wrong-click crosses, on both panels so the mirror is obvious
  state.crosses = state.crosses.filter((cr) => now - cr.born < 650);
  for (const cr of state.crosses) {
    const t = (now - cr.born) / 650;
    ctx.globalAlpha = 1 - t * 0.7;
    for (const px of [LEFT_X, RIGHT_X]) {
      const cxp = px + cr.x, cyp = PANEL_Y + cr.y, s = 17;
      ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cxp - s, cyp - s); ctx.lineTo(cxp + s, cyp + s);
      ctx.moveTo(cxp + s, cyp - s); ctx.lineTo(cxp - s, cyp + s);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // mirror cursor: your eye, in both pictures at once
  const local = mouseLocal();
  if (local && !state.paused) {
    for (const px of [LEFT_X, RIGHT_X]) {
      ctx.beginPath(); ctx.arc(px + local.x, PANEL_Y + local.y, 21, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(34,48,74,0.85)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(px + local.x, PANEL_Y + local.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = RED; ctx.fill();
    }
  }
  if (state.keys.active && !state.paused) {
    const px = state.keys.side === 0 ? LEFT_X : RIGHT_X;
    const kx = px + state.keys.x, ky = PANEL_Y + state.keys.y;
    ctx.strokeStyle = RED; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(kx - 26, ky); ctx.lineTo(kx - 8, ky);
    ctx.moveTo(kx + 8, ky); ctx.lineTo(kx + 26, ky);
    ctx.moveTo(kx, ky - 26); ctx.lineTo(kx, ky - 8);
    ctx.moveTo(kx, ky + 8); ctx.lineTo(kx, ky + 26);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(kx, ky, 30, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(193,39,45,0.5)'; ctx.stroke();
  }

  // footer: message ticker left, controls right, nothing over the art
  const fy = PANEL_Y + PANEL_H + 52;
  if (now < state.messageUntil) text(state.message, 36, fy, 25, INK, 'left');
  else text('Click a difference in either picture.', 36, fy, 25, '#6b5a43', 'left', 400);
  button('hint', 880, fy - 28, 168, 56,
    state.hintsLeft > 0 ? `Hint (${state.hintsLeft})` : 'No hints',
    { fill: state.hintsLeft > 0 ? GOLD : '#cbbd9d', ink: INK, size: 23, r: 28 });
  button('pause', 1064, fy - 28, 80, 56, state.paused ? '▶' : '❚❚',
    { fill: PAPER, ink: INK, edge: 'rgba(34,48,74,0.4)', size: 22, r: 28 });
  button('mute', 1160, fy - 28, 84, 56, state.muted ? 'Muted' : 'Sound',
    { fill: PAPER, ink: INK, edge: 'rgba(34,48,74,0.4)', size: 20, r: 28 });
  // floaters rise through the spine
  state.floaters = state.floaters.filter((f) => now - f.born < 1100);
  for (const f of state.floaters) {
    const t = (now - f.born) / 1100;
    ctx.globalAlpha = 1 - t * t;
    text(f.text, f.x, f.y - t * 64, 30, f.colour);
    ctx.globalAlpha = 1;
  }

  if (state.paused) {
    ctx.fillStyle = 'rgba(247,236,212,0.94)';
    ctx.fillRect(LEFT_X, PANEL_Y, W - 72, PANEL_H);
    text('Paused', W / 2, 330, 64, INK);
    text('No peeking. The pictures are covered.', W / 2, 388, 25, '#6b5a43', 'center', 400);
    button('resume', W / 2 - 140, 440, 280, 68, 'Keep looking', { fill: RED, size: 27, r: 34 });
  }
  if (state.timeLeft <= 0 && state.screen === 'play') {
    // gentle timeout: reveal the rest, still count the picture done
    for (const d of scene.diffs) state.found.add(d.id);
    say('Time. Here is everything that was hiding.');
    sceneDone();
  }
}

function drawComplete(now) {
  paper();
  const scene = SCENES[state.scene];
  const last = state.screen === 'done';
  text(last ? 'ALL FOUR PICTURES SOLVED' : `${scene.name.toUpperCase()} — SOLVED`,
    W / 2, 92, 52, INK);
  // stars pop in one by one
  const stars = state.stars[state.scene];
  for (let i = 0; i < 3; i++) {
    const born = state.finishedAt + i * 260;
    const t = Math.min(1, Math.max(0, (now - born) / 300));
    const size = 74 * (0.4 + 0.6 * t);
    text(i < stars ? '★' : '☆', W / 2 + (i - 1) * 104, 190, size,
      i < stars ? GOLD : 'rgba(34,48,74,0.35)');
  }
  // the solved pair, small, every circle in place — proof of the win
  const scale = 0.52;
  const pw = PANEL_W * scale;
  const lx = W / 2 - pw - 26;
  const rx = W / 2 + 26;
  const py = 248;
  const allAlt = new Set(scene.diffs.map((d) => d.id));
  drawPanel(scene, new Set(), lx, py, scale);
  drawPanel(scene, allAlt, rx, py, scale);
  for (const d of scene.diffs) {
    pencilCircle(lx + d.x * scale, py + d.y * scale, Math.min(d.r, 46) * scale, RED, 3.5);
    pencilCircle(rx + d.x * scale, py + d.y * scale, Math.min(d.r, 46) * scale, RED, 3.5);
  }
  const stats = last
    ? `Final score ${state.score} · best streak x${state.bestStreak}`
    : `Score ${state.score} · ${state.mistakes} wrong clicks · ${fmtTime(state.timeLeft)} to spare`;
  text(stats, W / 2, py + PANEL_H * scale + 44, 27, INK);
  if (last) {
    let best = 0;
    try { best = Number(localStorage.getItem('second-look-best') || 0); } catch { best = 0; }
    if (best) text(`Best score on this machine: ${best}`, W / 2, py + PANEL_H * scale + 82, 22, '#6b5a43', 'center', 400);
    button('again', W / 2 - 170, 640, 340, 68, 'Play again', { fill: RED, size: 28, r: 34 });
  } else {
    button('next', W / 2 - 210, 640, 420, 68,
      `Next: ${SCENES[state.scene + 1].name}  →`, { fill: RED, size: 28, r: 34 });
  }
  button('menu', 36, 664, 150, 52, 'Menu',
    { fill: PAPER, ink: INK, edge: 'rgba(34,48,74,0.4)', size: 21, r: 26 });
}

// ------------------------------------------------------------ input
function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}
function mouseLocal() {
  if (!state.mouse) return null;
  for (const px of [LEFT_X, RIGHT_X]) {
    const lx = state.mouse.x - px;
    const ly = state.mouse.y - PANEL_Y;
    if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) return { x: lx, y: ly };
  }
  return null;
}
canvas.addEventListener('pointermove', (event) => { state.mouse = toCanvas(event); });
canvas.addEventListener('pointerleave', () => { state.mouse = null; });
canvas.addEventListener('pointerdown', (event) => {
  const p = toCanvas(event);
  state.mouse = p;
  state.keys.active = false;
  for (const b of buttons) {
    if (!inside(p, b.x, b.y, b.w, b.h)) continue;
    sfx.click();
    if (b.id === 'play') startScene(0, false);
    else if (b.id === 'next') startScene(state.scene + 1);
    else if (b.id === 'again') startScene(0, false);
    else if (b.id === 'menu') state.screen = 'title';
    else if (b.id === 'hint') useHint();
    else if (b.id === 'pause') state.paused = !state.paused;
    else if (b.id === 'resume') state.paused = false;
    else if (b.id === 'mute') state.muted = !state.muted;
    return;
  }
  if (state.screen !== 'play' || state.paused) return;
  const local = mouseLocal();
  if (local) guess(local.x, local.y);
});
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) {
    startScene(0, false); event.preventDefault(); return;
  }
  if ((state.screen === 'complete' || state.screen === 'done') && key === 'enter') {
    if (state.screen === 'done') startScene(0, false);
    else startScene(state.scene + 1);
    return;
  }
  if (key >= '1' && key <= '4' && state.screen !== 'play') {
    startScene(Number(key) - 1, false); return;
  }
  if (state.screen !== 'play') return;
  const step = event.shiftKey ? 42 : 16;
  const k = state.keys;
  if (key === 'arrowleft' || key === 'a') { k.x = Math.max(0, k.x - step); k.active = true; }
  else if (key === 'arrowright' || key === 'd') { k.x = Math.min(PANEL_W, k.x + step); k.active = true; }
  else if (key === 'arrowup' || key === 'w') { k.y = Math.max(0, k.y - step); k.active = true; }
  else if (key === 'arrowdown' || key === 's') { k.y = Math.min(PANEL_H, k.y + step); k.active = true; }
  else if (key === 'tab') { k.side = 1 - k.side; k.active = true; event.preventDefault(); }
  else if (key === 'enter' || key === ' ') { k.active = true; guess(k.x, k.y); event.preventDefault(); }
  else if (key === 'h') useHint();
  else if (key === 'p' || key === 'escape') state.paused = !state.paused;
  else if (key === 'm') state.muted = !state.muted;
  else if (key === 'r') startScene(state.scene);
});

// ------------------------------------------------------------ loop
function frame(now) {
  const dt = Math.min(0.1, (now - state.lastTick) / 1000);
  state.lastTick = now;
  if (state.screen === 'play' && !state.paused && !shotMode) {
    state.timeLeft = Math.max(0, state.timeLeft - dt);
  }
  buttons = [];
  if (state.screen === 'title') drawTitle(now);
  else if (state.screen === 'play') drawPlay(now);
  else drawComplete(now);
  requestAnimationFrame(frame);
}

// Deterministic states for screenshots: ?shot=title|play|platform|complete
const shotMode = new URLSearchParams(location.search).get('shot');
if (shotMode === 'play' || shotMode === 'platform') {
  startScene(shotMode === 'play' ? 0 : 1, false);
  const picks = shotMode === 'play' ? ['hat', 'kettle', 'clock'] : ['moon', 'stripe'];
  for (const id of picks) state.found.add(id);
  state.score = picks.length * 125;
  state.streak = picks.length;
  state.timeLeft = 132;
  state.message = SCENES[state.scene].diffs.find((d) => d.id === picks[picks.length - 1]).what + '.';
  state.messageUntil = performance.now() + 60000;
  state.mouse = { x: LEFT_X + 352, y: PANEL_Y + 268 };
} else if (shotMode === 'complete') {
  startScene(0, false);
  for (const d of SCENES[0].diffs) state.found.add(d.id);
  state.score = 1240;
  state.mistakes = 1;
  state.timeLeft = 74;
  sceneDone();
  state.finishedAt = performance.now() - 2000;
}
requestAnimationFrame(frame);

// Small handle for the local smoke test; harmless in production.
window.__secondLook = { state, startScene, guess, useHint, SCENES };
