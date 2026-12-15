// Core game loop, interaction controller, animations & deterministic shot modes
// for Second Look v3.

import { SCENES, getSceneByIndex } from './scenes.js';
import {
  SCENE_W,
  SCENE_H,
  PALETTE,
  drawHandDrawnRing,
  drawHintBeacon,
  drawMissCross,
  fillStrokeRoundRect,
} from './draw-helpers.js';
import { SoundEngine } from './audio.js';

const MAX_HINTS = 3;
const BASE_POINTS = 100;
const STREAK_BONUS = 50;
const MISS_PENALTY_SECONDS = 3;

const sound = new SoundEngine();

const dom = {
  titleScreen: document.getElementById('title-screen'),
  gameScreen: document.getElementById('game-screen'),
  completeOverlay: document.getElementById('complete-overlay'),
  btnStart: document.getElementById('btn-start'),
  btnHome: document.getElementById('btn-home'),
  btnHint: document.getElementById('btn-hint'),
  btnRestart: document.getElementById('btn-restart'),
  btnMute: document.getElementById('btn-mute'),
  btnNextScene: document.getElementById('btn-next-scene'),
  btnCompleteHome: document.getElementById('btn-complete-home'),
  titleSceneChips: document.getElementById('title-scene-chips'),
  sceneSwitcher: document.getElementById('scene-switcher'),
  hudSceneNum: document.getElementById('hud-scene-num'),
  hudSceneTitle: document.getElementById('hud-scene-title'),
  progressDots: document.getElementById('progress-dots'),
  hudTimer: document.getElementById('hud-timer'),
  hudScore: document.getElementById('hud-score'),
  hudStreak: document.getElementById('hud-streak'),
  hudHintsLeft: document.getElementById('hud-hints-left'),
  quipBar: document.getElementById('quip-bar'),
  frameA: document.getElementById('frame-a'),
  frameB: document.getElementById('frame-b'),
  canvasA: document.getElementById('canvas-a'),
  canvasB: document.getElementById('canvas-b'),
  teaserA: document.getElementById('teaser-a'),
  teaserB: document.getElementById('teaser-b'),
  completeRibbon: document.getElementById('complete-ribbon'),
  completeTitle: document.getElementById('complete-title'),
  completeStars: document.getElementById('complete-stars'),
  statTime: document.getElementById('stat-time'),
  statScore: document.getElementById('stat-score'),
  statStreak: document.getElementById('stat-streak'),
  completeHighlight: document.getElementById('complete-highlight'),
};

const state = {
  mode: 'title', // 'title' | 'play' | 'complete'
  sceneIndex: 0,
  foundIds: new Set(),
  foundAnim: new Map(), // id -> progress 0..1
  clearedScenes: new Set(),
  elapsedSec: 0,
  score: 0,
  streak: 0,
  bestStreak: 0,
  hintsLeft: MAX_HINTS,
  activeHintId: null,
  hintTimer: 0,
  floaters: [], // { x, y, text, color, life, maxLife }
  misses: [], // { x, y, life, maxLife }
  confetti: [], // { x, y, vx, vy, size, color, rot, vrot, life }
  lastQuip: '',
  lastFrameTime: 0,
  isFrozenShot: false,
};

// Offscreen base caches so static scene art doesn't redraw 60x/sec unnecessarily
const cacheA = document.createElement('canvas');
const cacheB = document.createElement('canvas');
cacheA.width = SCENE_W;
cacheA.height = SCENE_H;
cacheB.width = SCENE_W;
cacheB.height = SCENE_H;

function formatTime(totalSeconds) {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function getDpr() {
  return Math.min(2, window.devicePixelRatio || 1);
}

function configureCanvasHiDpi(canvas, logicalW, logicalH) {
  const dpr = getDpr();
  const targetW = Math.round(logicalW * dpr);
  const targetH = Math.round(logicalH * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function renderBaseSceneCaches(scene) {
  const ctxA = cacheA.getContext('2d');
  const ctxB = cacheB.getContext('2d');
  ctxA.clearRect(0, 0, SCENE_W, SCENE_H);
  ctxB.clearRect(0, 0, SCENE_W, SCENE_H);
  scene.draw(ctxA, false);
  scene.draw(ctxB, true);
}

function renderTitleTeasers() {
  // Render zoomed live crop of Scene 1 (Royal Tea Party: Tuxedo Cat + Crown + Teapot Fish!)
  const heroScene = SCENES[0];
  const tempA = document.createElement('canvas');
  const tempB = document.createElement('canvas');
  tempA.width = SCENE_W;
  tempA.height = SCENE_H;
  tempB.width = SCENE_W;
  tempB.height = SCENE_H;
  heroScene.draw(tempA.getContext('2d'), false);
  heroScene.draw(tempB.getContext('2d'), true);

  const cropX = 76;
  const cropY = 148;
  const cropW = 310;
  const cropH = 280;

  const ctxA = configureCanvasHiDpi(dom.teaserA, 310, 280);
  const ctxB = configureCanvasHiDpi(dom.teaserB, 310, 280);
  ctxA.clearRect(0, 0, 310, 280);
  ctxB.clearRect(0, 0, 310, 280);

  ctxA.drawImage(tempA, cropX, cropY, cropW, cropH, 0, 0, 310, 280);
  ctxB.drawImage(tempB, cropX, cropY, cropW, cropH, 0, 0, 310, 280);

  // Add cheeky hand-drawn circle + "SPOT IT!" callout around the leaping teapot fish on Card B
  const fishX = 320 - cropX;
  const fishY = 262 - cropY;
  drawHandDrawnRing(ctxB, fishX, fishY, 44, 1, PALETTE.vermilion);
  fillStrokeRoundRect(ctxB, fishX - 46, fishY - 72, 92, 26, 13, PALETTE.marigold, 2.4);
  ctxB.fillStyle = PALETTE.ink;
  ctxB.font = '900 12px system-ui, sans-serif';
  ctxB.textAlign = 'center';
  ctxB.textBaseline = 'middle';
  ctxB.fillText('SPOT IT!', fishX, fishY - 58);
}

function buildStaticUiControls() {
  // Title screen direct scene chips
  dom.titleSceneChips.innerHTML = '';
  SCENES.forEach((scene, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'scene-chip';
    btn.textContent = `${scene.number}. ${scene.shortTitle}`;
    btn.addEventListener('click', () => {
      sound.playClick();
      startScene(idx);
    });
    dom.titleSceneChips.appendChild(btn);
  });

  // Gameplay bottom scene switcher buttons
  dom.sceneSwitcher.innerHTML = '';
  SCENES.forEach((scene, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'scene-dot-btn';
    btn.textContent = String(scene.number);
    btn.title = `${scene.number}. ${scene.title}`;
    btn.addEventListener('click', () => {
      sound.playClick();
      startScene(idx);
    });
    dom.sceneSwitcher.appendChild(btn);
  });
}

function setQuip(text, tag = null, tagClass = '') {
  state.lastQuip = text;
  if (tag) {
    dom.quipBar.innerHTML = `<span class="quip-tag ${tagClass}">${tag}</span>${text}`;
  } else {
    dom.quipBar.textContent = text;
  }
}

function updateHud() {
  const scene = getSceneByIndex(state.sceneIndex);
  dom.hudSceneNum.textContent = `${scene.number}/${SCENES.length}`;
  dom.hudSceneTitle.textContent = scene.title;
  dom.hudTimer.textContent = formatTime(state.elapsedSec);
  dom.hudScore.textContent = state.score.toLocaleString('en-US');

  if (state.streak >= 2) {
    dom.hudStreak.textContent = `${state.streak}×`;
    dom.hudStreak.classList.remove('hidden');
  } else {
    dom.hudStreak.classList.add('hidden');
  }

  dom.hudHintsLeft.textContent = `(${state.hintsLeft})`;
  dom.btnHint.disabled =
    state.hintsLeft <= 0 || state.foundIds.size >= scene.diffs.length || state.mode !== 'play';

  dom.btnMute.textContent = sound.muted ? 'SFX Off' : 'SFX On';

  // Progress dots
  dom.progressDots.innerHTML = '';
  scene.diffs.forEach((diff) => {
    const dot = document.createElement('span');
    const isFound = state.foundIds.has(diff.id);
    dot.className = isFound ? 'prog-dot found' : 'prog-dot';
    dot.textContent = isFound ? '✓' : '';
    dot.title = isFound ? diff.label : 'Unspotted difference';
    dom.progressDots.appendChild(dot);
  });

  // Scene switcher active/cleared states
  const btns = dom.sceneSwitcher.querySelectorAll('.scene-dot-btn');
  btns.forEach((btn, idx) => {
    btn.classList.toggle('active', idx === state.sceneIndex);
    btn.classList.toggle('cleared', state.clearedScenes.has(idx) && idx !== state.sceneIndex);
  });
}

function showTitleScreen() {
  state.mode = 'title';
  state.isFrozenShot = false;
  dom.titleScreen.classList.remove('hidden');
  dom.gameScreen.classList.add('hidden');
  dom.completeOverlay.classList.add('hidden');
  renderTitleTeasers();
}

function startScene(index) {
  state.sceneIndex = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  state.mode = 'play';
  state.isFrozenShot = false;
  state.foundIds.clear();
  state.foundAnim.clear();
  state.elapsedSec = 0;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.hintsLeft = MAX_HINTS;
  state.activeHintId = null;
  state.hintTimer = 0;
  state.floaters = [];
  state.misses = [];
  state.confetti = [];

  const scene = getSceneByIndex(state.sceneIndex);
  renderBaseSceneCaches(scene);

  dom.titleScreen.classList.add('hidden');
  dom.gameScreen.classList.remove('hidden');
  dom.completeOverlay.classList.add('hidden');

  setQuip(`Spot all 8 silly changes in ${scene.title} — click either panel!`);
  updateHud();
  drawGamePanels(0);
}

function computeStars() {
  let stars = 1;
  if (state.elapsedSec <= 95 && state.hintsLeft >= 1) stars = 2;
  if (state.elapsedSec <= 65 && state.hintsLeft >= 2) stars = 3;
  return stars;
}

function renderStarSvg(filled) {
  const fill = filled ? '#F4B942' : '#E8DFCC';
  return `<span class="star-icon"><svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true"><polygon points="21,3 26.8,14.6 39.6,16.5 30.3,25.5 32.5,38.3 21,32.2 9.5,38.3 11.7,25.5 2.4,16.5 15.2,14.6" fill="${fill}" stroke="#1D1A2B" stroke-width="2.8" stroke-linejoin="round"/></svg></span>`;
}

function openCompleteOverlay(forcedStats = null) {
  const scene = getSceneByIndex(state.sceneIndex);
  state.mode = 'complete';
  state.clearedScenes.add(state.sceneIndex);

  const stars = forcedStats ? forcedStats.stars : computeStars();
  const displayTime = forcedStats ? forcedStats.time : state.elapsedSec;
  const displayScore = forcedStats ? forcedStats.score : state.score;
  const displayStreak = forcedStats ? forcedStats.bestStreak : Math.max(1, state.bestStreak);
  const highlight = forcedStats
    ? forcedStats.highlight
    : scene.diffs[Math.min(1, scene.diffs.length - 1)].quip;

  dom.completeRibbon.textContent =
    state.sceneIndex === SCENES.length - 1 ? 'Grand Finale Complete!' : 'All 8 Spotted!';
  dom.completeTitle.textContent = `${scene.title} Cleared!`;
  dom.completeStars.innerHTML = [1, 2, 3].map((n) => renderStarSvg(n <= stars)).join('');
  dom.statTime.textContent = formatTime(displayTime);
  dom.statScore.textContent = displayScore.toLocaleString('en-US');
  dom.statStreak.textContent = `${displayStreak}×`;
  dom.completeHighlight.textContent = `Top gag: "${highlight}"`;

  const isLast = state.sceneIndex === SCENES.length - 1;
  dom.btnNextScene.querySelector('span').textContent = isLast ? 'Play Again' : 'Next Scene';

  dom.completeOverlay.classList.remove('hidden');
  updateHud();
}

function spawnConfetti(cx, cy, count = 18) {
  const colors = [PALETTE.vermilion, PALETTE.marigold, PALETTE.mint, PALETTE.cobalt, PALETTE.pink];
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const speed = 70 + Math.random() * 145;
    state.confetti.push({
      x: cx,
      y: cy,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed - 60,
      size: 5 + Math.random() * 5,
      color: colors[i % colors.length],
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 8,
      life: 0.95 + Math.random() * 0.35,
    });
  }
}

function handleBoardClick(event, canvas) {
  if (state.mode !== 'play') return;
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * SCENE_W;
  const y = ((event.clientY - rect.top) / rect.height) * SCENE_H;

  const scene = getSceneByIndex(state.sceneIndex);

  // Check if click hits an unfound difference (generous 1.15x hit radius!)
  let matched = null;
  let bestDist = Infinity;
  for (const diff of scene.diffs) {
    if (state.foundIds.has(diff.id)) continue;
    const d = Math.hypot(x - diff.x, y - diff.y);
    if (d <= diff.r * 1.15 && d < bestDist) {
      bestDist = d;
      matched = diff;
    }
  }

  if (matched) {
    state.foundIds.add(matched.id);
    state.foundAnim.set(matched.id, 0.08);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const earned = BASE_POINTS + (state.streak - 1) * STREAK_BONUS;
    state.score += earned;

    if (state.activeHintId === matched.id) {
      state.activeHintId = null;
      state.hintTimer = 0;
    }

    state.floaters.push({
      x: matched.x,
      y: matched.y - matched.r * 0.5,
      text: state.streak >= 2 ? `+${earned} · ${state.streak}×` : `+${earned}`,
      color: PALETTE.mint,
      life: 1.25,
      maxLife: 1.25,
    });
    spawnConfetti(matched.x, matched.y, 16);
    sound.playFound(state.streak);
    setQuip(matched.quip, 'FOUND!');
    updateHud();

    if (state.foundIds.size >= scene.diffs.length) {
      sound.playVictory();
      spawnConfetti(SCENE_W * 0.5, SCENE_H * 0.4, 34);
      setTimeout(() => {
        if (state.mode === 'play' && state.foundIds.size >= scene.diffs.length) {
          openCompleteOverlay();
        }
      }, 520);
    }
    return;
  }

  // Ignore clicks on already-found spots cleanly without punishing the player
  for (const diff of scene.diffs) {
    if (state.foundIds.has(diff.id) && Math.hypot(x - diff.x, y - diff.y) <= diff.r) {
      return;
    }
  }

  // Miss! Reset streak, add small time penalty, show crisp X & gentle board shake
  state.streak = 0;
  state.elapsedSec += MISS_PENALTY_SECONDS;
  state.misses.push({ x, y, life: 0.65, maxLife: 0.65 });
  state.floaters.push({
    x,
    y: y - 16,
    text: `+${MISS_PENALTY_SECONDS}s`,
    color: PALETTE.vermilion,
    life: 0.85,
    maxLife: 0.85,
  });
  sound.playMiss();
  setQuip('Not quite there — look closely at the characters and props!', 'MISS', 'miss');

  dom.frameA.classList.remove('shake');
  dom.frameB.classList.remove('shake');
  void dom.frameA.offsetWidth;
  dom.frameA.classList.add('shake');
  dom.frameB.classList.add('shake');
  updateHud();
}

function triggerHint() {
  if (state.mode !== 'play' || state.hintsLeft <= 0) return;
  const scene = getSceneByIndex(state.sceneIndex);
  const remaining = scene.diffs.filter((d) => !state.foundIds.has(d.id));
  if (!remaining.length) return;

  const target = remaining[0];
  state.hintsLeft -= 1;
  state.activeHintId = target.id;
  state.hintTimer = 5.5;
  sound.playHint();
  setQuip(`Look closely near the ${target.label}!`, 'HINT', 'hint');
  updateHud();
}

function drawOverlaysOnCanvas(ctx, scene, timeSec) {
  // Found hand-drawn rings
  for (const diff of scene.diffs) {
    if (!state.foundIds.has(diff.id)) continue;
    const prog = state.foundAnim.get(diff.id) ?? 1;
    drawHandDrawnRing(ctx, diff.x, diff.y, diff.r * 0.92, prog, PALETTE.vermilion);
  }

  // Active Hint Beacon
  if (state.activeHintId) {
    const hintDiff = scene.diffs.find((d) => d.id === state.activeHintId);
    if (hintDiff && !state.foundIds.has(hintDiff.id)) {
      drawHintBeacon(ctx, hintDiff.x, hintDiff.y, hintDiff.r * 0.96, timeSec);
    }
  }

  // Miss crosses
  for (const m of state.misses) {
    drawMissCross(ctx, m.x, m.y, m.life / m.maxLife);
  }

  // Confetti particles
  for (const c of state.confetti) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, c.life));
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.4;
    ctx.fillRect(-c.size / 2, -c.size * 0.35, c.size, c.size * 0.7);
    ctx.strokeRect(-c.size / 2, -c.size * 0.35, c.size, c.size * 0.7);
    ctx.restore();
  }

  // Floating score/penalty pills
  for (const f of state.floaters) {
    const t = 1 - f.life / f.maxLife;
    const fy = f.y - t * 28;
    const alpha = Math.min(1, (f.life / f.maxLife) * 2.2);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '900 15px system-ui, sans-serif';
    const tw = ctx.measureText(f.text).width;
    const padX = 12;
    const bw = tw + padX * 2;
    const bh = 28;
    const clampedX = Math.max(bw / 2 + 8, Math.min(SCENE_W - bw / 2 - 8, f.x));
    const clampedY = Math.max(24, fy);
    fillStrokeRoundRect(ctx, clampedX - bw / 2, clampedY - bh / 2, bw, bh, 14, f.color, 2.4);
    ctx.fillStyle = PALETTE.cream;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(f.text, clampedX, clampedY + 0.5);
    ctx.restore();
  }
}

function drawGamePanels(timeSec) {
  const scene = getSceneByIndex(state.sceneIndex);
  const ctxA = configureCanvasHiDpi(dom.canvasA, SCENE_W, SCENE_H);
  const ctxB = configureCanvasHiDpi(dom.canvasB, SCENE_W, SCENE_H);

  ctxA.clearRect(0, 0, SCENE_W, SCENE_H);
  ctxB.clearRect(0, 0, SCENE_W, SCENE_H);
  ctxA.drawImage(cacheA, 0, 0);
  ctxB.drawImage(cacheB, 0, 0);

  drawOverlaysOnCanvas(ctxA, scene, timeSec);
  drawOverlaysOnCanvas(ctxB, scene, timeSec);
}

function tick(nowMs) {
  const dt = state.lastFrameTime ? Math.min(0.05, (nowMs - state.lastFrameTime) / 1000) : 0;
  state.lastFrameTime = nowMs;

  if (state.mode === 'play' && !state.isFrozenShot) {
    const prevSec = Math.floor(state.elapsedSec);
    state.elapsedSec += dt;
    if (Math.floor(state.elapsedSec) !== prevSec) {
      dom.hudTimer.textContent = formatTime(state.elapsedSec);
    }

    // Advance ring draw-in animations
    for (const [id, prog] of state.foundAnim.entries()) {
      if (prog < 1) {
        state.foundAnim.set(id, Math.min(1, prog + dt * 4.2));
      }
    }

    if (state.activeHintId) {
      state.hintTimer -= dt;
      if (state.hintTimer <= 0) {
        state.activeHintId = null;
      }
    }

    // Update floaters, misses, confetti
    state.floaters = state.floaters.filter((f) => {
      f.life -= dt;
      return f.life > 0;
    });
    state.misses = state.misses.filter((m) => {
      m.life -= dt;
      return m.life > 0;
    });
    state.confetti = state.confetti.filter((c) => {
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vy += 280 * dt;
      c.rot += c.vrot * dt;
      c.life -= dt;
      return c.life > 0;
    });
  }

  if (state.mode === 'play' || state.mode === 'complete') {
    drawGamePanels(nowMs / 1000);
  }

  requestAnimationFrame(tick);
}

// ---------------------------------------------------------------------------
// DETERMINISTIC SHOT MODES (?shot=title|play|platform|complete)
// ---------------------------------------------------------------------------

function applyDeterministicShot(shotName) {
  if (shotName === 'title') {
    showTitleScreen();
    return true;
  }

  if (shotName === 'play') {
    startScene(0); // Royal Tea Party
    state.isFrozenShot = true;
    state.elapsedSec = 24;
    state.score = 250;
    state.streak = 2;
    state.bestStreak = 2;
    state.hintsLeft = 3;
    // Pre-spot Teapot Goldfish & Fried-Egg Clock so active rings + floater shine while
    // the missing Royal Crown, Giraffe, Pug, Ducky, Cactus & Chef Mouse pop out cleanly!
    state.foundIds.add('egg-clock');
    state.foundAnim.set('egg-clock', 1);
    state.foundIds.add('teapot-fish');
    state.foundAnim.set('teapot-fish', 1);
    const fish = SCENES[0].diffs.find((d) => d.id === 'teapot-fish');
    state.floaters = [
      {
        x: fish.x,
        y: fish.y - 42,
        text: '+150 · 2×',
        color: PALETTE.mint,
        life: 1.0,
        maxLife: 1.25,
      },
    ];
    setQuip(fish.quip, 'FOUND!');
    updateHud();
    drawGamePanels(0.4);
    return true;
  }

  if (shotName === 'platform') {
    startScene(1); // Express Platform
    state.isFrozenShot = true;
    state.elapsedSec = 38;
    state.score = 450;
    state.streak = 3;
    state.bestStreak = 3;
    state.hintsLeft = 2;
    for (const id of ['moon-board', 'bear-cake', 'pigeon-boots']) {
      state.foundIds.add(id);
      state.foundAnim.set(id, 1);
    }
    state.activeHintId = 'heart-balloons';
    state.hintTimer = 5;
    setQuip('Look closely near the Chimney Balloons!', 'HINT', 'hint');
    updateHud();
    drawGamePanels(0.5);
    return true;
  }

  if (shotName === 'complete') {
    startScene(0);
    state.isFrozenShot = true;
    SCENES[0].diffs.forEach((d) => {
      state.foundIds.add(d.id);
      state.foundAnim.set(d.id, 1);
    });
    state.elapsedSec = 46;
    state.score = 1350;
    state.bestStreak = 6;
    state.hintsLeft = 2;
    drawGamePanels(0.2);
    openCompleteOverlay({
      stars: 3,
      time: 46,
      score: 1350,
      bestStreak: 6,
      highlight: 'That is definitely not Earl Grey leaping from the spout!',
    });
    return true;
  }

  return false;
}

function bindEvents() {
  dom.btnStart.addEventListener('click', () => {
    sound.playClick();
    startScene(0);
  });

  dom.btnHome.addEventListener('click', () => {
    sound.playClick();
    showTitleScreen();
  });

  dom.btnHint.addEventListener('click', () => {
    triggerHint();
  });

  dom.btnRestart.addEventListener('click', () => {
    sound.playClick();
    startScene(state.sceneIndex);
  });

  dom.btnMute.addEventListener('click', () => {
    sound.toggleMute();
    if (!sound.muted) sound.playClick();
    updateHud();
  });

  dom.btnNextScene.addEventListener('click', () => {
    sound.playClick();
    startScene(state.sceneIndex + 1);
  });

  dom.btnCompleteHome.addEventListener('click', () => {
    sound.playClick();
    showTitleScreen();
  });

  dom.canvasA.addEventListener('pointerdown', (e) => handleBoardClick(e, dom.canvasA));
  dom.canvasB.addEventListener('pointerdown', (e) => handleBoardClick(e, dom.canvasB));

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key.toLowerCase();

    if (key === 'm') {
      sound.toggleMute();
      updateHud();
      return;
    }

    if (state.mode === 'title') {
      if (key === 'enter' || key === ' ') {
        e.preventDefault();
        sound.playClick();
        startScene(0);
      } else if (key >= '1' && key <= '4') {
        sound.playClick();
        startScene(Number(key) - 1);
      }
      return;
    }

    if (state.mode === 'complete') {
      if (key === 'enter' || key === ' ') {
        e.preventDefault();
        sound.playClick();
        startScene(state.sceneIndex + 1);
      } else if (key === 'escape') {
        showTitleScreen();
      }
      return;
    }

    if (state.mode === 'play') {
      if (key === 'h') {
        triggerHint();
      } else if (key === 'r') {
        sound.playClick();
        startScene(state.sceneIndex);
      } else if (key === 'escape') {
        sound.playClick();
        showTitleScreen();
      } else if (key >= '1' && key <= '4') {
        sound.playClick();
        startScene(Number(key) - 1);
      }
    }
  });

  window.addEventListener('resize', () => {
    if (state.mode === 'title') {
      renderTitleTeasers();
    } else {
      drawGamePanels(performance.now() / 1000);
    }
  });
}

function init() {
  buildStaticUiControls();
  bindEvents();

  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot || !applyDeterministicShot(shot)) {
    showTitleScreen();
  }

  // Expose minimal read-only inspection hook for automated smoke checks
  window.__SECOND_LOOK__ = {
    version: '3.0.0',
    sceneCount: SCENES.length,
    getState: () => ({
      mode: state.mode,
      sceneIndex: state.sceneIndex,
      sceneTitle: getSceneByIndex(state.sceneIndex).title,
      foundCount: state.foundIds.size,
      totalDiffs: getSceneByIndex(state.sceneIndex).diffs.length,
      score: state.score,
      streak: state.streak,
      hintsLeft: state.hintsLeft,
    }),
  };

  requestAnimationFrame(tick);
}

init();
