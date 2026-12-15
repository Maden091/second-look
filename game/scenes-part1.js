// Scenes 1 & 2 for Second Look v3:
// 1. Royal Tea Party (hero scene)
// 2. Express Platform (featured in ?shot=platform)

import {
  SCENE_W,
  SCENE_H,
  PALETTE,
  setupInk,
  drawShadow,
  fillStrokeRect,
  fillStrokeRoundRect,
  fillStrokeCircle,
  fillStrokeEllipse,
  fillStrokePoly,
  drawGloss,
  drawEye,
  drawSparkle,
  drawCloud,
  applyPaperGrain,
} from './draw-helpers.js';

// ---------------------------------------------------------------------------
// SCENE 1: ROYAL TEA PARTY
// ---------------------------------------------------------------------------

function drawTeaPartyBackground(ctx) {
  // Sunlit buttercream wallpaper with soft sage vertical stripes
  ctx.fillStyle = '#FFF5DC';
  ctx.fillRect(0, 0, SCENE_W, 315);
  ctx.fillStyle = '#F3E5BE';
  for (let x = 0; x < SCENE_W; x += 36) {
    ctx.fillRect(x, 0, 16, 315);
  }
  // Chair rail / wainscoting
  fillStrokeRect(ctx, -4, 286, SCENE_W + 8, 14, '#E2C391', 2.4);
  fillStrokeRect(ctx, -4, 300, SCENE_W + 8, 22, '#CFA870', 2.4);

  // Warm parquet wood floor
  ctx.fillStyle = '#C98A52';
  ctx.fillRect(0, 322, SCENE_W, SCENE_H - 322);
  ctx.strokeStyle = '#9F6434';
  ctx.lineWidth = 1.6;
  for (let y = 348; y < SCENE_H; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SCENE_W, y);
    ctx.stroke();
    const offset = ((y - 348) / 30) % 2 === 0 ? 0 : 48;
    for (let x = offset; x < SCENE_W; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, y - 30);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  }

  // Oval woven plum-and-gold parlor rug
  fillStrokeEllipse(ctx, 300, 466, 255, 62, 0, '#9B3A5A', 3);
  fillStrokeEllipse(ctx, 300, 466, 232, 48, 0, '#D95D6F', 2.2);
  fillStrokeEllipse(ctx, 300, 466, 198, 34, 0, '#F5C469', 2);
  fillStrokeEllipse(ctx, 300, 466, 174, 24, 0, '#FFF1D0', 1.8);
}

function drawTeaWindow(ctx, isDiff) {
  ctx.save();
  // Window opening path (arched top)
  const wx = 450;
  const wy = 42;
  const ww = 122;
  const wh = 198;

  ctx.save();
  ctx.beginPath();
  ctx.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0);
  ctx.lineTo(wx + ww, wy + wh);
  ctx.lineTo(wx, wy + wh);
  ctx.closePath();
  ctx.clip();

  // Bright cobalt-sky morning view
  ctx.fillStyle = '#7ED0F5';
  ctx.fillRect(wx, wy, ww, wh);
  // Distant garden hedge
  ctx.fillStyle = '#47A876';
  ctx.beginPath();
  ctx.arc(wx + 24, wy + wh, 38, Math.PI, 0);
  ctx.arc(wx + 72, wy + wh, 44, Math.PI, 0);
  ctx.arc(wx + 114, wy + wh, 32, Math.PI, 0);
  ctx.fill();

  if (!isDiff) {
    // Panel A: Fluffy cloud & cheerful red hot-air balloon
    drawCloud(ctx, wx + 36, wy + 52, 0.72, PALETTE.white);
    // Hot-air balloon
    const bx = wx + 82;
    const by = wy + 102;
    setupInk(ctx, 1.8);
    ctx.beginPath();
    ctx.moveTo(bx - 9, by + 18);
    ctx.lineTo(bx - 5, by + 34);
    ctx.moveTo(bx + 9, by + 18);
    ctx.lineTo(bx + 5, by + 34);
    ctx.stroke();
    fillStrokeRoundRect(ctx, bx - 9, by + 34, 18, 12, 3, PALETTE.wood, 2);
    fillStrokeEllipse(ctx, bx, by, 24, 27, 0, PALETTE.vermilion, 2.4);
    fillStrokeEllipse(ctx, bx, by, 10, 26, 0, PALETTE.marigold, 2);
  } else {
    // Panel B: Giant curious spotted giraffe peeking right past the window!
    drawCloud(ctx, wx + 28, wy + 44, 0.6, PALETTE.white);
    // Long neck rising from bottom-right
    fillStrokePoly(
      ctx,
      [
        [wx + 128, wy + 206],
        [wx + 92, wy + 206],
        [wx + 62, wy + 122],
        [wx + 95, wy + 112],
      ],
      PALETTE.marigold,
      2.6
    );
    // Giraffe spots on neck
    fillStrokeCircle(ctx, wx + 92, wy + 150, 7, PALETTE.cocoa, 1.6);
    fillStrokeCircle(ctx, wx + 106, wy + 178, 8, PALETTE.cocoa, 1.6);
    fillStrokeCircle(ctx, wx + 82, wy + 174, 5, PALETTE.cocoa, 1.6);
    // Ossicones (horns)
    setupInk(ctx, 3);
    ctx.beginPath();
    ctx.moveTo(wx + 74, wy + 82);
    ctx.lineTo(wx + 68, wy + 64);
    ctx.moveTo(wx + 88, wy + 82);
    ctx.lineTo(wx + 94, wy + 64);
    ctx.stroke();
    fillStrokeCircle(ctx, wx + 68, wy + 62, 5, PALETTE.cocoa, 2);
    fillStrokeCircle(ctx, wx + 94, wy + 62, 5, PALETTE.cocoa, 2);
    // Ears
    fillStrokeEllipse(ctx, wx + 98, wy + 92, 13, 6, -0.35, PALETTE.marigold, 2.2);
    // Head + snout
    fillStrokeEllipse(ctx, wx + 68, wy + 102, 24, 18, -0.15, PALETTE.marigold, 2.6);
    fillStrokeEllipse(ctx, wx + 46, wy + 110, 15, 12, 0.1, '#FCE3B0', 2.4);
    // Nostrils & goofy smile
    fillStrokeCircle(ctx, wx + 40, wy + 107, 2.2, PALETTE.ink, 0);
    fillStrokeCircle(ctx, wx + 49, wy + 107, 2.2, PALETTE.ink, 0);
    setupInk(ctx, 2.2);
    ctx.beginPath();
    ctx.arc(wx + 47, wy + 112, 7, 0.15, Math.PI * 0.85);
    ctx.stroke();
    drawEye(ctx, wx + 69, wy + 96, 6.5, -1.5, 0.5);
  }
  ctx.restore();

  // Crisp arched cream window casing + mullions
  setupInk(ctx, 5.5, PALETTE.cream);
  ctx.beginPath();
  ctx.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0);
  ctx.lineTo(wx + ww, wy + wh);
  ctx.lineTo(wx, wy + wh);
  ctx.closePath();
  ctx.stroke();

  setupInk(ctx, 3);
  ctx.beginPath();
  ctx.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0);
  ctx.lineTo(wx + ww, wy + wh);
  ctx.lineTo(wx, wy + wh);
  ctx.closePath();
  ctx.stroke();

  // Mullion crossbar
  ctx.beginPath();
  ctx.moveTo(wx, wy + 132);
  ctx.lineTo(wx + ww, wy + 132);
  ctx.moveTo(wx + ww / 2, wy + 4);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.stroke();

  // Window sill
  fillStrokeRoundRect(ctx, wx - 10, wy + wh - 2, ww + 20, 14, 5, PALETTE.cream, 2.6);
  ctx.restore();
}

function drawBirdcage(ctx, isDiff) {
  const cx = 74;
  const cy = 108;
  ctx.save();
  // Ceiling chain
  setupInk(ctx, 2.6);
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, cy - 52);
  ctx.stroke();
  fillStrokeCircle(ctx, cx, cy - 48, 6, PALETTE.marigold, 2.2);

  // Cage back dome fill
  ctx.fillStyle = 'rgba(255, 248, 232, 0.65)';
  ctx.beginPath();
  ctx.arc(cx, cy - 10, 34, Math.PI, 0);
  ctx.lineTo(cx + 34, cy + 32);
  ctx.lineTo(cx - 34, cy + 32);
  ctx.closePath();
  ctx.fill();

  if (!isDiff) {
    // Panel A: Plump sky-blue parakeet perched cheerfully
    setupInk(ctx, 2.4);
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy + 16);
    ctx.lineTo(cx + 26, cy + 16);
    ctx.stroke();
    // Tail feathers
    fillStrokePoly(
      ctx,
      [
        [cx - 10, cy + 10],
        [cx - 24, cy + 28],
        [cx - 8, cy + 24],
      ],
      PALETTE.cobalt,
      2
    );
    // Body & head
    fillStrokeEllipse(ctx, cx + 2, cy + 2, 16, 13, -0.2, '#4BB3E6', 2.4);
    fillStrokeCircle(ctx, cx + 11, cy - 11, 10, '#4BB3E6', 2.4);
    // Wing
    fillStrokeEllipse(ctx, cx - 2, cy + 3, 9, 6, 0.25, PALETTE.cobalt, 2);
    // Beak & eye
    fillStrokePoly(
      ctx,
      [
        [cx + 19, cy - 13],
        [cx + 28, cy - 9],
        [cx + 19, cy - 6],
      ],
      PALETTE.marigold,
      2
    );
    drawEye(ctx, cx + 13, cy - 13, 3.6, 0.8, 0);
  } else {
    // Panel B: Potted bright green cactus with a magenta flower inside!
    fillStrokePoly(
      ctx,
      [
        [cx - 16, cy + 10],
        [cx + 16, cy + 10],
        [cx + 11, cy + 30],
        [cx - 11, cy + 30],
      ],
      PALETTE.tangerine,
      2.2
    );
    fillStrokeRoundRect(ctx, cx - 19, cy + 4, 38, 8, 3, PALETTE.vermilion, 2.2);
    // Cactus trunk & arms
    fillStrokeRoundRect(ctx, cx - 10, cy - 24, 20, 30, 10, PALETTE.mint, 2.4);
    fillStrokeRoundRect(ctx, cx - 23, cy - 14, 15, 9, 4, PALETTE.mint, 2.2);
    fillStrokeRoundRect(ctx, cx - 23, cy - 22, 9, 14, 4, PALETTE.mint, 2.2);
    fillStrokeRoundRect(ctx, cx + 8, cy - 10, 15, 9, 4, PALETTE.mint, 2.2);
    fillStrokeRoundRect(ctx, cx + 14, cy - 19, 9, 15, 4, PALETTE.mint, 2.2);
    // Pink cactus bloom on top
    fillStrokeCircle(ctx, cx - 5, cy - 27, 5.5, PALETTE.berry, 1.8);
    fillStrokeCircle(ctx, cx + 5, cy - 27, 5.5, PALETTE.berry, 1.8);
    fillStrokeCircle(ctx, cx, cy - 31, 5.5, PALETTE.pink, 1.8);
    fillStrokeCircle(ctx, cx, cy - 26, 3.5, PALETTE.marigold, 1.5);
  }

  // Brass cage bars & base
  setupInk(ctx, 2.2, '#A87522');
  for (const dx of [-20, -7, 7, 20]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy - 39 + Math.abs(dx) * 0.35);
    ctx.lineTo(cx + dx, cy + 32);
    ctx.stroke();
  }
  // Outer brass rim
  setupInk(ctx, 2.8);
  ctx.beginPath();
  ctx.arc(cx, cy - 10, 34, Math.PI, 0);
  ctx.lineTo(cx + 34, cy + 32);
  ctx.lineTo(cx - 34, cy + 32);
  ctx.closePath();
  ctx.stroke();

  if (isDiff) {
    // Swung-open tiny cage door to explain where the bird went!
    fillStrokeRoundRect(ctx, cx + 33, cy - 4, 18, 28, 3, 'rgba(244, 185, 66, 0.35)', 2.4);
  }

  fillStrokeRoundRect(ctx, cx - 38, cy + 30, 76, 12, 6, PALETTE.marigold, 2.6);
  ctx.restore();
}

function drawPortrait(ctx, isDiff) {
  const px = 256;
  const py = 102;
  ctx.save();
  drawShadow(ctx, px + 4, py + 5, 46, 54, 0.14);
  // Hanging ribbon
  setupInk(ctx, 2.2);
  ctx.beginPath();
  ctx.moveTo(px - 22, py - 46);
  ctx.lineTo(px, py - 74);
  ctx.lineTo(px + 22, py - 46);
  ctx.stroke();
  fillStrokeCircle(ctx, px, py - 74, 4.5, PALETTE.marigold, 2);

  // Ornate gilded oval frame
  fillStrokeEllipse(ctx, px, py, 46, 54, 0, PALETTE.marigold, 3);
  fillStrokeEllipse(ctx, px, py, 37, 45, 0, isDiff ? '#8AD0F0' : '#435E6B', 2.4);

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(px, py, 35, 43, 0, 0, Math.PI * 2);
  ctx.clip();

  if (!isDiff) {
    // Panel A: Dignified Victorian grey cat with monocle & cravat
    fillStrokeEllipse(ctx, px, py + 40, 30, 24, 0, PALETTE.plum, 2.2);
    fillStrokePoly(
      ctx,
      [
        [px - 10, py + 24],
        [px + 10, py + 24],
        [px, py + 44],
      ],
      PALETTE.cream,
      2
    );
    // Cat ears
    fillStrokePoly(
      ctx,
      [
        [px - 20, py - 10],
        [px - 24, py - 32],
        [px - 6, py - 18],
      ],
      '#9CA3AF',
      2.2
    );
    fillStrokePoly(
      ctx,
      [
        [px + 20, py - 10],
        [px + 24, py - 32],
        [px + 6, py - 18],
      ],
      '#9CA3AF',
      2.2
    );
    // Cat face
    fillStrokeCircle(ctx, px, py - 2, 22, '#9CA3AF', 2.4);
    drawEye(ctx, px - 8, py - 5, 4.2, 0, 0);
    drawEye(ctx, px + 8, py - 5, 4.2, 0, 0);
    // Golden monocle on right eye
    fillStrokeCircle(ctx, px + 8, py - 5, 8.5, 'rgba(255,255,255,0.2)', 2.2, PALETTE.marigold);
    // Nose & stern mustache
    fillStrokePoly(
      ctx,
      [
        [px - 4, py + 2],
        [px + 4, py + 2],
        [px, py + 7],
      ],
      PALETTE.pink,
      1.6
    );
    fillStrokeEllipse(ctx, px - 9, py + 10, 9, 4, -0.15, PALETTE.cream, 1.8);
    fillStrokeEllipse(ctx, px + 9, py + 10, 9, 4, 0.15, PALETTE.cream, 1.8);
  } else {
    // Panel B: Goofy golden pug wearing cool dark sunglasses & big pink tongue out!
    fillStrokeEllipse(ctx, px, py + 40, 30, 22, 0, PALETTE.vermilion, 2.2);
    // Floppy pug ears
    fillStrokeEllipse(ctx, px - 22, py - 12, 8, 14, 0.4, PALETTE.cocoa, 2.2);
    fillStrokeEllipse(ctx, px + 22, py - 12, 8, 14, -0.4, PALETTE.cocoa, 2.2);
    // Pug head
    fillStrokeCircle(ctx, px, py - 2, 22, '#E9C486', 2.4);
    // Snout
    fillStrokeEllipse(ctx, px, py + 6, 14, 10, 0, '#7A543E', 2);
    // Big goofy pink tongue
    fillStrokeRoundRect(ctx, px - 6, py + 11, 12, 16, 6, PALETTE.pink, 2);
    // Cool teal-rimmed sunglasses
    fillStrokeRoundRect(ctx, px - 21, py - 13, 18, 13, 4, PALETTE.ink, 2.2, PALETTE.teal);
    fillStrokeRoundRect(ctx, px + 3, py - 13, 18, 13, 4, PALETTE.ink, 2.2, PALETTE.teal);
    setupInk(ctx, 2.6, PALETTE.teal);
    ctx.beginPath();
    ctx.moveTo(px - 3, py - 8);
    ctx.lineTo(px + 3, py - 8);
    ctx.stroke();
    // Glint on sunglasses
    ctx.strokeStyle = PALETTE.white;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px - 17, py - 9);
    ctx.lineTo(px - 12, py - 4);
    ctx.moveTo(px + 7, py - 9);
    ctx.lineTo(px + 12, py - 4);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

function drawWallClock(ctx, isDiff) {
  const cx = 382;
  const cy = 102;
  ctx.save();
  drawShadow(ctx, cx + 3, cy + 4, 34, 34, 0.14);
  if (!isDiff) {
    // Panel A: Vintage mahogany wall clock showing 3:00
    fillStrokeCircle(ctx, cx, cy, 34, PALETTE.cocoa, 3);
    fillStrokeCircle(ctx, cx, cy, 27, PALETTE.cream, 2.2);
    // Hour ticks
    setupInk(ctx, 2.2);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const inner = i % 3 === 0 ? 18 : 21;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24);
      ctx.stroke();
    }
    // Hands at 3:00
    setupInk(ctx, 3.2);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy - 17);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 14, cy);
    ctx.stroke();
    fillStrokeCircle(ctx, cx, cy, 3.5, PALETTE.vermilion, 1.8);
  } else {
    // Panel B: Giant sunny-side-up fried egg nailed to the wall!
    ctx.fillStyle = PALETTE.white;
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy - 12);
    ctx.bezierCurveTo(cx - 38, cy - 32, cx - 2, cy - 42, cx + 16, cy - 28);
    ctx.bezierCurveTo(cx + 38, cy - 24, cx + 42, cy + 8, cx + 26, cy + 26);
    ctx.bezierCurveTo(cx + 14, cy + 42, cx - 20, cy + 38, cx - 32, cy + 18);
    ctx.bezierCurveTo(cx - 42, cy + 4, cx - 34, cy - 4, cx - 28, cy - 12);
    ctx.closePath();
    ctx.fill();
    setupInk(ctx, 2.8);
    ctx.stroke();
    // Bright sunny yolk
    fillStrokeCircle(ctx, cx + 2, cy + 2, 16, PALETTE.marigold, 2.6);
    drawGloss(ctx, cx + 2, cy + 2, 10, -2.5, -1.5, 3.5);
    // Tiny cute clock hands stuck on the yolk for extra comedy
    setupInk(ctx, 2.4);
    ctx.beginPath();
    ctx.moveTo(cx + 2, cy + 2);
    ctx.lineTo(cx + 2, cy - 9);
    ctx.moveTo(cx + 2, cy + 2);
    ctx.lineTo(cx + 11, cy + 4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTuxedoCatAndChair(ctx, isDiff) {
  ctx.save();
  // Velvet plum armchair behind cat
  drawShadow(ctx, 148, 444, 72, 18, 0.2);
  // Chair wooden legs
  fillStrokeRoundRect(ctx, 98, 372, 14, 70, 5, PALETTE.cocoa, 2.6);
  fillStrokeRoundRect(ctx, 184, 372, 14, 70, 5, PALETTE.cocoa, 2.6);
  // Chair high tufted backrest
  fillStrokeRoundRect(ctx, 84, 214, 128, 146, 26, PALETTE.plum, 3);
  fillStrokeRoundRect(ctx, 96, 226, 104, 122, 18, PALETTE.berry, 2);
  // Chair seat cushion
  fillStrokeRoundRect(ctx, 78, 344, 140, 34, 14, PALETTE.plum, 3);
  // Rolled armrests
  fillStrokeCircle(ctx, 86, 336, 18, PALETTE.berry, 2.8);
  fillStrokeCircle(ctx, 210, 336, 18, PALETTE.berry, 2.8);

  // Smug Tuxedo Cat!
  const cx = 152;
  const cy = 294;
  // Curled tail peeking left
  ctx.save();
  setupInk(ctx, 11, PALETTE.ink);
  ctx.beginPath();
  ctx.moveTo(cx - 32, cy + 44);
  ctx.bezierCurveTo(cx - 72, cy + 36, cx - 78, cy - 12, cx - 54, cy - 22);
  ctx.stroke();
  setupInk(ctx, 6, '#2E2B42');
  ctx.stroke();
  ctx.restore();

  // Plump tuxedo body
  fillStrokeEllipse(ctx, cx, cy + 16, 46, 52, 0, '#2B283E', 3);
  // Crisp white tuxedo bib
  fillStrokeEllipse(ctx, cx + 6, cy + 16, 24, 34, 0, PALETTE.cream, 2.4);
  // Red bow tie on cat!
  fillStrokePoly(
    ctx,
    [
      [cx + 6, cy - 10],
      [cx - 10, cy - 19],
      [cx - 10, cy - 1],
    ],
    PALETTE.vermilion,
    2.2
  );
  fillStrokePoly(
    ctx,
    [
      [cx + 6, cy - 10],
      [cx + 22, cy - 19],
      [cx + 22, cy - 1],
    ],
    PALETTE.vermilion,
    2.2
  );
  fillStrokeCircle(ctx, cx + 6, cy - 10, 5.5, PALETTE.marigold, 2);

  // Cute white paws resting near edge of table
  fillStrokeEllipse(ctx, cx - 18, cy + 54, 14, 10, 0, PALETTE.cream, 2.4);
  fillStrokeEllipse(ctx, cx + 26, cy + 50, 14, 10, -0.2, PALETTE.cream, 2.4);

  // Cat Ears
  fillStrokePoly(
    ctx,
    [
      [cx - 34, cy - 64],
      [cx - 42, cy - 102],
      [cx - 10, cy - 82],
    ],
    '#2B283E',
    2.8
  );
  fillStrokePoly(
    ctx,
    [
      [cx - 30, cy - 70],
      [cx - 35, cy - 92],
      [cx - 16, cy - 80],
    ],
    PALETTE.pink,
    1.8
  );
  fillStrokePoly(
    ctx,
    [
      [cx + 38, cy - 64],
      [cx + 46, cy - 102],
      [cx + 14, cy - 82],
    ],
    '#2B283E',
    2.8
  );
  fillStrokePoly(
    ctx,
    [
      [cx + 34, cy - 70],
      [cx + 39, cy - 92],
      [cx + 20, cy - 80],
    ],
    PALETTE.pink,
    1.8
  );

  // Cat Head
  fillStrokeEllipse(ctx, cx + 2, cy - 52, 42, 35, 0, '#2B283E', 3);
  // White muzzle cheeks
  fillStrokeEllipse(ctx, cx - 7, cy - 38, 14, 10, 0, PALETTE.cream, 2);
  fillStrokeEllipse(ctx, cx + 13, cy - 38, 14, 10, 0, PALETTE.cream, 2);
  // Expressive amber eyes
  drawEye(ctx, cx - 13, cy - 56, 9, 1.5, 0, PALETTE.marigold);
  drawEye(ctx, cx + 17, cy - 56, 9, 1.5, 0, PALETTE.marigold);
  // Pink triangle nose
  fillStrokePoly(
    ctx,
    [
      [cx - 3, cy - 45],
      [cx + 9, cy - 45],
      [cx + 3, cy - 38],
    ],
    PALETTE.pink,
    2
  );
  // Whiskers
  setupInk(ctx, 2);
  for (const dy of [-4, 2, 8]) {
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy - 40 + dy);
    ctx.lineTo(cx - 48, cy - 42 + dy * 1.4);
    ctx.moveTo(cx + 28, cy - 40 + dy);
    ctx.lineTo(cx + 52, cy - 42 + dy * 1.4);
    ctx.stroke();
  }

  // DIFFERENCE 1: Royal Gold Crown (Panel A) vs Missing Crown + cheeky fur tuft (Panel B)
  if (!isDiff) {
    ctx.save();
    ctx.translate(cx + 3, cy - 96);
    ctx.rotate(-0.08);
    fillStrokePoly(
      ctx,
      [
        [-26, 14],
        [-32, -16],
        [-12, -2],
        [0, -24],
        [12, -2],
        [32, -16],
        [26, 14],
      ],
      PALETTE.marigold,
      2.8
    );
    // Crown base band & jewels
    fillStrokeRoundRect(ctx, -27, 8, 54, 9, 4, '#E09A24', 2.2);
    fillStrokeCircle(ctx, 0, -4, 5.5, PALETTE.vermilion, 2);
    fillStrokeCircle(ctx, -16, 1, 3.8, PALETTE.cobalt, 1.8);
    fillStrokeCircle(ctx, 16, 1, 3.8, PALETTE.mint, 1.8);
    fillStrokeCircle(ctx, -32, -18, 4.5, PALETTE.butter, 2);
    fillStrokeCircle(ctx, 0, -26, 5, PALETTE.butter, 2);
    fillStrokeCircle(ctx, 32, -18, 4.5, PALETTE.butter, 2);
    drawSparkle(ctx, 32, -30, 7, PALETTE.butter);
    ctx.restore();
  } else {
    // Bare head with cute tousled black fur tuft where crown used to sit
    setupInk(ctx, 2.8);
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 86);
    ctx.quadraticCurveTo(cx - 12, cy - 102, cx + 1, cy - 94);
    ctx.quadraticCurveTo(cx + 8, cy - 106, cx + 12, cy - 86);
    ctx.stroke();
  }

  ctx.restore();
}

function drawTeaTableAndProps(ctx, isDiff) {
  ctx.save();
  // Table wooden legs underneath
  fillStrokeRoundRect(ctx, 224, 392, 16, 86, 4, PALETTE.cocoa, 2.6);
  fillStrokeRoundRect(ctx, 486, 392, 16, 86, 4, PALETTE.cocoa, 2.6);

  // DIFFERENCE 8: Under-table mouse peeking from beneath tablecloth!
  const mx = 276;
  const my = 468;
  drawShadow(ctx, mx, my + 16, 36, 10, 0.2);
  // Mouse tail
  setupInk(ctx, 3, PALETTE.pink);
  ctx.beginPath();
  ctx.moveTo(mx - 22, my + 8);
  ctx.quadraticCurveTo(mx - 48, my + 14, mx - 44, my - 4);
  ctx.stroke();
  // Plump brown mouse body & big ears
  fillStrokeCircle(ctx, mx - 14, my - 14, 11, '#A67C64', 2.4);
  fillStrokeCircle(ctx, mx - 14, my - 14, 6, PALETTE.pink, 1.4);
  fillStrokeCircle(ctx, mx + 10, my - 14, 11, '#A67C64', 2.4);
  fillStrokeCircle(ctx, mx + 10, my - 14, 6, PALETTE.pink, 1.4);
  fillStrokeEllipse(ctx, mx - 2, my + 2, 22, 18, 0, '#A67C64', 2.6);
  drawEye(ctx, mx - 8, my - 2, 3.6, 1, 0);
  drawEye(ctx, mx + 6, my - 2, 3.6, 1, 0);
  fillStrokeCircle(ctx, mx + 16, my + 3, 4, PALETTE.pink, 1.8);

  if (!isDiff) {
    // Panel A: Big wedge of yellow Swiss cheese
    fillStrokePoly(
      ctx,
      [
        [mx + 14, my + 14],
        [mx + 56, my + 14],
        [mx + 48, my - 14],
        [mx + 16, my - 2],
      ],
      PALETTE.marigold,
      2.6
    );
    fillStrokeCircle(ctx, mx + 30, my + 4, 4.5, '#D4921E', 1.6);
    fillStrokeCircle(ctx, mx + 44, my - 1, 3.8, '#D4921E', 1.6);
    fillStrokeCircle(ctx, mx + 42, my + 9, 3, '#D4921E', 1.5);
  } else {
    // Panel B: Tall puffy white Chef Hat on the mouse + wooden spoon!
    fillStrokeRoundRect(ctx, mx - 16, my - 30, 28, 12, 4, PALETTE.white, 2.4);
    fillStrokeCircle(ctx, mx - 12, my - 37, 11, PALETTE.white, 2.4);
    fillStrokeCircle(ctx, mx - 1, my - 42, 13, PALETTE.white, 2.4);
    fillStrokeCircle(ctx, mx + 10, my - 37, 11, PALETTE.white, 2.4);
    ctx.fillStyle = PALETTE.white;
    ctx.fillRect(mx - 14, my - 38, 24, 14);
    // Wooden spoon held upright
    setupInk(ctx, 4.5, PALETTE.wood);
    ctx.beginPath();
    ctx.moveTo(mx + 26, my + 14);
    ctx.lineTo(mx + 38, my - 24);
    ctx.stroke();
    fillStrokeEllipse(ctx, mx + 40, my - 28, 8, 12, 0.3, PALETTE.woodLight, 2.2);
  }

  // Tablecloth draped over table (vermilion & cream gingham!)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(192, 326);
  ctx.lineTo(526, 326);
  ctx.lineTo(536, 422);
  // Scalloped hem
  for (let x = 536; x >= 196; x -= 34) {
    ctx.quadraticCurveTo(x - 17, 438, x - 34, 422);
  }
  ctx.closePath();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(184, 320, 360, 125);
  // Gingham stripes
  ctx.fillStyle = 'rgba(230, 75, 60, 0.35)';
  for (let x = 190; x < 540; x += 28) {
    ctx.fillRect(x, 320, 14, 125);
  }
  for (let y = 326; y < 440; y += 26) {
    ctx.fillRect(184, y, 360, 13);
  }
  ctx.restore();
  setupInk(ctx, 3);
  ctx.stroke();
  ctx.restore();

  // Table top surface (warm butter-cream cloth top)
  fillStrokeRoundRect(ctx, 192, 314, 334, 24, 10, PALETTE.cream, 3);

  // Cute teacup next to cat
  drawShadow(ctx, 214, 334, 22, 6, 0.16);
  fillStrokeEllipse(ctx, 214, 332, 22, 6, 0, PALETTE.white, 2.2);
  fillStrokeRoundRect(ctx, 200, 312, 28, 19, 8, PALETTE.butter, 2.4);
  setupInk(ctx, 2.6);
  ctx.beginPath();
  ctx.arc(230, 321, 6, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();

  // COBALT TEAPOT + DIFFERENCE 2 (Steam vs Leaping Goldfish!)
  const tx = 278;
  const ty = 304;
  drawShadow(ctx, tx, ty + 28, 34, 8, 0.18);
  // Handle (left)
  setupInk(ctx, 6, PALETTE.ink);
  ctx.beginPath();
  ctx.arc(tx - 26, ty + 2, 16, Math.PI * 0.5, Math.PI * 1.55);
  ctx.stroke();
  setupInk(ctx, 2.5, PALETTE.cobalt);
  ctx.stroke();
  // Spout (pointing up-right)
  fillStrokePoly(
    ctx,
    [
      [tx + 24, ty + 8],
      [tx + 48, ty - 18],
      [tx + 40, ty - 24],
      [tx + 18, ty - 6],
    ],
    PALETTE.cobalt,
    2.8
  );
  // Teapot round belly
  fillStrokeEllipse(ctx, tx, ty + 4, 32, 26, 0, PALETTE.cobalt, 3);
  // Gold stripe & gloss
  fillStrokeRect(ctx, tx - 30, ty + 1, 60, 8, PALETTE.marigold, 2);
  drawGloss(ctx, tx - 4, ty + 4, 20, -2.5, -1.7, 3.2);
  // Lid & knob
  fillStrokeEllipse(ctx, tx, ty - 20, 19, 7, 0, PALETTE.cobalt, 2.6);
  fillStrokeCircle(ctx, tx, ty - 29, 6, PALETTE.marigold, 2.4);

  if (!isDiff) {
    // Panel A: Polite swirling white tea steam wisps
    setupInk(ctx, 3.2, PALETTE.white);
    for (const dx of [0, 14]) {
      ctx.beginPath();
      ctx.moveTo(tx + 44 + dx * 0.4, ty - 26);
      ctx.bezierCurveTo(
        tx + 36 + dx,
        ty - 44,
        tx + 58 + dx,
        ty - 52,
        tx + 46 + dx,
        ty - 70
      );
      ctx.stroke();
    }
    setupInk(ctx, 1.8, 'rgba(29,26,43,0.35)');
    ctx.beginPath();
    ctx.moveTo(tx + 44, ty - 26);
    ctx.bezierCurveTo(tx + 36, ty - 44, tx + 58, ty - 52, tx + 46, ty - 70);
    ctx.stroke();
  } else {
    // Panel B: Bright startled ORANGE GOLDFISH leaping straight out of the teapot spout!
    ctx.save();
    ctx.translate(tx + 46, ty - 44);
    ctx.rotate(-0.45);
    // Tail fin
    fillStrokePoly(
      ctx,
      [
        [-22, 0],
        [-38, -14],
        [-34, 0],
        [-38, 14],
      ],
      PALETTE.vermilion,
      2.4
    );
    // Top dorsal fin
    fillStrokePoly(
      ctx,
      [
        [-10, -13],
        [4, -24],
        [10, -12],
      ],
      PALETTE.vermilion,
      2.2
    );
    // Plump orange body
    fillStrokeEllipse(ctx, 0, 0, 24, 15, 0, PALETTE.tangerine, 2.8);
    // Golden belly stripe
    fillStrokeEllipse(ctx, 2, 5, 14, 6, 0, PALETTE.butter, 0);
    // Big surprised eye & "O" mouth!
    drawEye(ctx, 11, -4, 6.2, 1, -0.5);
    fillStrokeCircle(ctx, 24, 3, 3.8, PALETTE.vermilion, 2);
    ctx.restore();
    // Sparkling sky-blue water splash droplets
    for (const [dx, dy] of [
      [24, -46],
      [68, -68],
      [76, -34],
    ]) {
      fillStrokeEllipse(ctx, tx + dx, ty + dy, 4.5, 7, 0.4, PALETTE.sky, 1.8);
    }
  }

  // TIERED CAKE + DIFFERENCE 7 (Strawberry vs Yellow Rubber Ducky!)
  const kx = 446;
  const ky = 326;
  drawShadow(ctx, kx, ky + 8, 44, 9, 0.18);
  // Porcelain cake pedestal
  fillStrokePoly(
    ctx,
    [
      [kx - 20, ky + 6],
      [kx + 20, ky + 6],
      [kx + 10, ky - 8],
      [kx - 10, ky - 8],
    ],
    PALETTE.white,
    2.4
  );
  fillStrokeEllipse(ctx, kx, ky - 9, 44, 9, 0, PALETTE.white, 2.6);
  // Bottom cake tier
  fillStrokeRoundRect(ctx, kx - 36, ky - 42, 72, 34, 7, '#FCE4B0', 2.6);
  // Pink frosting drip
  ctx.fillStyle = PALETTE.pink;
  ctx.beginPath();
  ctx.moveTo(kx - 36, ky - 42);
  ctx.lineTo(kx + 36, ky - 42);
  ctx.lineTo(kx + 36, ky - 28);
  for (let x = kx + 36; x > kx - 36; x -= 18) {
    ctx.quadraticCurveTo(x - 9, ky - 18, x - 18, ky - 28);
  }
  ctx.closePath();
  ctx.fill();
  setupInk(ctx, 2.4);
  ctx.stroke();
  // Top cake tier
  fillStrokeRoundRect(ctx, kx - 24, ky - 64, 48, 24, 6, '#FCE4B0', 2.4);
  fillStrokeRoundRect(ctx, kx - 26, ky - 68, 52, 11, 5, PALETTE.pink, 2.2);

  if (!isDiff) {
    // Panel A: Glossy red strawberry topper
    fillStrokePoly(
      ctx,
      [
        [kx - 12, ky - 78],
        [kx + 12, ky - 78],
        [kx, ky - 66],
      ],
      PALETTE.mint,
      2
    );
    fillStrokeEllipse(ctx, kx, ky - 80, 12, 14, 0, PALETTE.vermilion, 2.5);
    // Tiny seeds
    ctx.fillStyle = PALETTE.butter;
    for (const [sx, sy] of [
      [-4, -82],
      [4, -81],
      [0, -74],
      [-5, -75],
      [5, -75],
    ]) {
      ctx.beginPath();
      ctx.arc(kx + sx, ky + sy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Panel B: Cheerful bright yellow RUBBER DUCKY sitting atop the cake!
    fillStrokeEllipse(ctx, kx - 2, ky - 76, 17, 12, 0, PALETTE.marigold, 2.5);
    fillStrokeCircle(ctx, kx + 9, ky - 90, 11, PALETTE.marigold, 2.5);
    // Wing
    fillStrokeEllipse(ctx, kx - 4, ky - 75, 9, 5, -0.15, PALETTE.butter, 2);
    // Orange duck bill
    fillStrokeEllipse(ctx, kx + 20, ky - 89, 7, 4, 0.1, PALETTE.tangerine, 2);
    drawEye(ctx, kx + 11, ky - 92, 3.2, 0.8, 0);
  }

  ctx.restore();
}

export const SCENE_TEA_PARTY = {
  id: 'tea-party',
  number: 1,
  title: 'Royal Tea Party',
  shortTitle: 'Tea Party',
  tagline: 'A very dignified feline tea service... mostly.',
  accent: PALETTE.vermilion,
  diffs: [
    {
      id: 'cat-crown',
      x: 155,
      y: 196,
      r: 46,
      label: "Cat's Royal Crown",
      quip: 'Someone dethroned His Majesty the Tuxedo Cat!',
    },
    {
      id: 'teapot-fish',
      x: 320,
      y: 262,
      r: 48,
      label: 'Teapot Goldfish',
      quip: 'That is definitely not Earl Grey leaping from the spout!',
    },
    {
      id: 'portrait-pug',
      x: 256,
      y: 102,
      r: 50,
      label: 'Ancestor Portrait',
      quip: 'Grandpa Whiskers got swapped for a cool pug in shades!',
    },
    {
      id: 'cage-cactus',
      x: 74,
      y: 108,
      r: 48,
      label: 'Birdcage Cactus',
      quip: 'The parakeet escaped and left a blooming cactus behind!',
    },
    {
      id: 'egg-clock',
      x: 382,
      y: 102,
      r: 44,
      label: 'Fried-Egg Clock',
      quip: 'Breakfast o-clock! A sunny-side-up egg replaced the dial!',
    },
    {
      id: 'window-giraffe',
      x: 511,
      y: 138,
      r: 52,
      label: 'Window Giraffe',
      quip: 'A nosy giraffe just dropped by to check the pastries!',
    },
    {
      id: 'cake-ducky',
      x: 446,
      y: 244,
      r: 44,
      label: 'Cake Rubber Ducky',
      quip: 'Rubber ducky frosting: 10/10 presentation, 0/10 chewiness!',
    },
    {
      id: 'chef-mouse',
      x: 282,
      y: 454,
      r: 48,
      label: 'Chef Mouse',
      quip: 'The floor mouse upgraded from cheese thief to head chef!',
    },
  ],
  draw(ctx, isDiff) {
    drawTeaPartyBackground(ctx);
    drawTeaWindow(ctx, isDiff);
    drawBirdcage(ctx, isDiff);
    drawPortrait(ctx, isDiff);
    drawWallClock(ctx, isDiff);
    drawTuxedoCatAndChair(ctx, isDiff);
    drawTeaTableAndProps(ctx, isDiff);
    applyPaperGrain(ctx);
  },
};

// ---------------------------------------------------------------------------
// SCENE 2: EXPRESS PLATFORM (Also showcased in ?shot=platform)
// ---------------------------------------------------------------------------

function drawPlatformBackground(ctx) {
  // Bright sunlit vintage station glass arch sky
  ctx.fillStyle = '#9EDBF7';
  ctx.fillRect(0, 0, SCENE_W, 240);
  drawCloud(ctx, 185, 68, 0.85, PALETTE.white);
  drawCloud(ctx, 430, 56, 0.78, PALETTE.white);

  // Cream station back wall & arches
  ctx.fillStyle = '#F7EAD2';
  ctx.fillRect(0, 152, SCENE_W, 198);

  // Arched sunlit station windows in background wall
  for (const wx of [355, 456, 545]) {
    ctx.fillStyle = '#BFE7FB';
    ctx.beginPath();
    ctx.arc(wx, 206, 30, Math.PI, 0);
    ctx.lineTo(wx + 30, 276);
    ctx.lineTo(wx - 30, 276);
    ctx.closePath();
    ctx.fill();
    setupInk(ctx, 2.4);
    ctx.stroke();
  }

  // Wrought-iron station canopy roof + scalloped valance
  fillStrokePoly(
    ctx,
    [
      [-8, 0],
      [SCENE_W + 8, 0],
      [SCENE_W + 8, 44],
      [-8, 44],
    ],
    '#2F5D62',
    3
  );
  // Decorative cream trim under roof
  for (let x = 0; x < SCENE_W; x += 40) {
    fillStrokeCircle(ctx, x + 20, 44, 12, '#4A848A', 2.2);
  }
  // Iron support pillars
  fillStrokeRect(ctx, 392, 44, 16, 308, '#3B6F75', 2.6);

  // Train track gravel strip on left
  ctx.fillStyle = '#7E7672';
  ctx.fillRect(0, 344, 290, 36);
  // Steel rails
  fillStrokeRect(ctx, 0, 356, 286, 6, '#CBD5E1', 2);
  fillStrokeRect(ctx, 0, 370, 286, 6, '#CBD5E1', 2);

  // Platform safety yellow edge + sunlit checkerboard tiles
  fillStrokePoly(
    ctx,
    [
      [0, 382],
      [SCENE_W, 342],
      [SCENE_W, SCENE_H],
      [0, SCENE_H],
    ],
    '#F5E5C8',
    3
  );
  // Perspective tile lines
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 382);
  ctx.lineTo(SCENE_W, 342);
  ctx.lineTo(SCENE_W, SCENE_H);
  ctx.lineTo(0, SCENE_H);
  ctx.closePath();
  ctx.clip();

  // Warm terracotta checkerboard pattern along platform
  for (let row = 0; row < 6; row++) {
    const y0 = 352 + row * 34;
    for (let col = 0; col < 10; col++) {
      if ((row + col) % 2 === 0) {
        ctx.fillStyle = 'rgba(214, 152, 102, 0.34)';
        ctx.fillRect(col * 64 - row * 10, y0, 64, 34);
      }
    }
  }
  // Yellow safety stripe along track edge
  fillStrokePoly(
    ctx,
    [
      [0, 386],
      [SCENE_W, 346],
      [SCENE_W, 358],
      [0, 398],
    ],
    PALETTE.marigold,
    2.2
  );
  ctx.restore();
}

function drawLocomotive(ctx, isDiff) {
  ctx.save();
  // DIFFERENCE 1: Smokestack steam puffs (Panel A) vs Giant Heart Balloons (Panel B)
  const sx = 108;
  const sy = 160;
  if (!isDiff) {
    drawCloud(ctx, sx + 8, sy - 38, 0.72, PALETTE.cream);
    drawCloud(ctx, sx + 40, sy - 66, 0.92, PALETTE.white);
    drawCloud(ctx, sx - 24, sy - 74, 0.62, PALETTE.cream);
  } else {
    // 3 big glossy floating heart balloons rising out of chimney!
    const drawHeartBalloon = (hx, hy, sc, color) => {
      ctx.save();
      setupInk(ctx, 2);
      ctx.beginPath();
      ctx.moveTo(hx, hy + 18 * sc);
      ctx.quadraticCurveTo(hx - 6, sy - 2, sx, sy + 2);
      ctx.stroke();

      ctx.translate(hx, hy);
      ctx.scale(sc, sc);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 16);
      ctx.bezierCurveTo(-24, 2, -26, -22, -10, -22);
      ctx.bezierCurveTo(-2, -22, 0, -14, 0, -10);
      ctx.bezierCurveTo(0, -14, 2, -22, 10, -22);
      ctx.bezierCurveTo(26, -22, 24, 2, 0, 16);
      ctx.closePath();
      ctx.fill();
      setupInk(ctx, 2.4);
      ctx.stroke();
      // Gloss
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.ellipse(-9, -11, 4, 2.5, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawHeartBalloon(sx - 28, sy - 58, 0.95, PALETTE.berry);
    drawHeartBalloon(sx + 26, sy - 72, 1.08, PALETTE.vermilion);
    drawHeartBalloon(sx - 2, sy - 98, 0.85, PALETTE.marigold);
  }

  // Train cab (back left)
  fillStrokeRoundRect(ctx, -10, 148, 102, 162, 10, PALETTE.vermilion, 3);
  fillStrokeRoundRect(ctx, -14, 138, 114, 18, 8, PALETTE.ink, 2.8);
  // Cab window
  fillStrokeRoundRect(ctx, 18, 174, 54, 52, 8, '#D7F1FD', 2.8);
  // Brass handrail
  fillStrokeRect(ctx, 12, 240, 72, 8, PALETTE.marigold, 2);

  // Locomotive smokestack
  fillStrokePoly(
    ctx,
    [
      [sx - 14, 198],
      [sx - 20, 152],
      [sx + 20, 152],
      [sx + 14, 198],
    ],
    '#2C2A3E',
    2.8
  );
  fillStrokeRoundRect(ctx, sx - 24, 144, 48, 12, 5, PALETTE.marigold, 2.6);

  // Brass steam dome
  fillStrokeCircle(ctx, 166, 194, 20, PALETTE.marigold, 2.8);

  // Boiler barrel
  fillStrokeRoundRect(ctx, 84, 194, 154, 118, 22, PALETTE.vermilion, 3);
  // Decorative gold boiler stripes
  fillStrokeRect(ctx, 122, 194, 12, 118, PALETTE.marigold, 2.2);
  fillStrokeRect(ctx, 178, 194, 12, 118, PALETTE.marigold, 2.2);

  // Undercarriage & big chunky wheels
  fillStrokeRoundRect(ctx, 0, 304, 268, 30, 8, '#2E2B42', 3);
  // Cowcatcher front bumper
  fillStrokePoly(
    ctx,
    [
      [234, 314],
      [276, 356],
      [226, 356],
    ],
    PALETTE.marigold,
    2.8
  );
  // Wheels
  for (const wx of [44, 116, 188]) {
    fillStrokeCircle(ctx, wx, 344, 28, PALETTE.vermilion, 3);
    fillStrokeCircle(ctx, wx, 344, 17, PALETTE.marigold, 2.4);
    fillStrokeCircle(ctx, wx, 344, 6, PALETTE.ink, 2);
  }
  // Connecting rod
  fillStrokeRoundRect(ctx, 40, 340, 154, 9, 4, PALETTE.cream, 2.2);

  // Front circular smokebox face
  const fx = 232;
  const fy = 254;
  fillStrokeEllipse(ctx, fx, fy, 36, 56, 0, '#35324B', 3);
  fillStrokeEllipse(ctx, fx + 4, fy, 26, 44, 0, '#474363', 2.2);

  // Brass headlamp at top of nose
  fillStrokeCircle(ctx, fx + 4, fy - 34, 15, PALETTE.marigold, 2.6);
  fillStrokeCircle(ctx, fx + 6, fy - 34, 9, PALETTE.butter, 2);

  // DIFFERENCE 2: Locomotive Nose Number Plate vs Giant Mustache & Bow Tie!
  if (!isDiff) {
    fillStrokeRoundRect(ctx, fx - 14, fy + 2, 38, 26, 6, PALETTE.vermilion, 2.4);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '900 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('07', fx + 5, fy + 16);
  } else {
    // Googly eyes on nose + giant handlebar mustache + bright red bow tie!
    drawEye(ctx, fx - 6, fy - 4, 8, 1, 0);
    drawEye(ctx, fx + 15, fy - 4, 8, 1, 0);
    // Big handlebar mustache
    ctx.fillStyle = PALETTE.cream;
    ctx.beginPath();
    ctx.moveTo(fx + 4, fy + 12);
    ctx.bezierCurveTo(fx - 14, fy + 2, fx - 38, fy + 26, fx - 26, fy + 34);
    ctx.bezierCurveTo(fx - 12, fy + 38, fx - 4, fy + 24, fx + 4, fy + 22);
    ctx.bezierCurveTo(fx + 12, fy + 24, fx + 22, fy + 38, fx + 36, fy + 32);
    ctx.bezierCurveTo(fx + 46, fy + 22, fx + 22, fy + 2, fx + 4, fy + 12);
    ctx.closePath();
    ctx.fill();
    setupInk(ctx, 2.6);
    ctx.stroke();
    // Bright vermilion bow tie beneath mustache
    fillStrokePoly(
      ctx,
      [
        [fx + 4, fy + 38],
        [fx - 16, fy + 28],
        [fx - 16, fy + 48],
      ],
      PALETTE.vermilion,
      2.2
    );
    fillStrokePoly(
      ctx,
      [
        [fx + 4, fy + 38],
        [fx + 24, fy + 28],
        [fx + 24, fy + 48],
      ],
      PALETTE.vermilion,
      2.2
    );
    fillStrokeCircle(ctx, fx + 4, fy + 38, 6, PALETTE.marigold, 2);
  }
  ctx.restore();
}

function drawDestinationBoard(ctx, isDiff) {
  const bx = 318;
  const by = 88;
  ctx.save();
  // Hanging rods from canopy
  setupInk(ctx, 3);
  ctx.beginPath();
  ctx.moveTo(bx - 54, 44);
  ctx.lineTo(bx - 54, by - 26);
  ctx.moveTo(bx + 54, 44);
  ctx.lineTo(bx + 54, by - 26);
  ctx.stroke();

  fillStrokeRoundRect(ctx, bx - 78, by - 28, 156, 58, 10, '#222134', 3);
  fillStrokeRoundRect(ctx, bx - 71, by - 21, 142, 44, 6, '#302E47', 1.8);

  if (!isDiff) {
    // Panel A: PARIS 09:15
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PARIS  09:15', bx, by - 4);
    ctx.fillStyle = PALETTE.marigold;
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.fillText('PLATFORM 2 · ON TIME', bx, by + 14);
  } else {
    // Panel B: MOON 99:99 + big bright yellow crescent moon!
    ctx.fillStyle = PALETTE.marigold;
    ctx.font = '900 18px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('MOON 99:99', bx - 30, by - 3);
    ctx.fillStyle = '#8AD0F0';
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.fillText('ROCKET EXPRESS', bx - 28, by + 14);
    // Crescent moon badge on left
    ctx.save();
    ctx.translate(bx - 50, by);
    fillStrokeCircle(ctx, 0, 0, 14, PALETTE.marigold, 2);
    ctx.fillStyle = '#302E47';
    ctx.beginPath();
    ctx.arc(6, -3, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawConductorBear(ctx, isDiff) {
  const cx = 328;
  const cy = 310;
  ctx.save();
  drawShadow(ctx, cx, cy + 84, 42, 12, 0.2);

  // Legs & shiny black boots
  fillStrokeRoundRect(ctx, cx - 26, cy + 44, 20, 38, 7, '#2A3F5F', 2.6);
  fillStrokeRoundRect(ctx, cx + 6, cy + 44, 20, 38, 7, '#2A3F5F', 2.6);
  fillStrokeEllipse(ctx, cx - 16, cy + 82, 16, 9, 0, PALETTE.ink, 2.4);
  fillStrokeEllipse(ctx, cx + 16, cy + 82, 16, 9, 0, PALETTE.ink, 2.4);

  // Navy conductor jacket
  fillStrokeEllipse(ctx, cx, cy + 12, 38, 46, 0, '#2A3F5F', 3);
  // Gold double-breasted buttons
  for (const dy of [-8, 8, 24]) {
    fillStrokeCircle(ctx, cx - 10, cy + dy, 4, PALETTE.marigold, 1.8);
    fillStrokeCircle(ctx, cx + 10, cy + dy, 4, PALETTE.marigold, 1.8);
  }
  // Red necktie
  fillStrokePoly(
    ctx,
    [
      [cx - 6, cy - 26],
      [cx + 6, cy - 26],
      [cx + 8, cy - 6],
      [cx, cy + 4],
      [cx - 8, cy - 6],
    ],
    PALETTE.vermilion,
    2
  );

  // Raised right arm holding green departure flag
  fillStrokeEllipse(ctx, cx + 38, cy - 4, 14, 24, -0.7, '#2A3F5F', 2.6);
  fillStrokeCircle(ctx, cx + 52, cy - 16, 10, '#8D5838', 2.4);
  // Flag pole & mint flag
  setupInk(ctx, 3);
  ctx.beginPath();
  ctx.moveTo(cx + 52, cy - 4);
  ctx.lineTo(cx + 52, cy - 62);
  ctx.stroke();
  fillStrokePoly(
    ctx,
    [
      [cx + 52, cy - 62],
      [cx + 86, cy - 52],
      [cx + 52, cy - 38],
    ],
    PALETTE.mint,
    2.4
  );

  // Left arm resting on belly
  fillStrokeEllipse(ctx, cx - 34, cy + 12, 13, 22, 0.4, '#2A3F5F', 2.6);
  fillStrokeCircle(ctx, cx - 34, cy + 28, 9, '#8D5838', 2.4);

  // Friendly brown bear head & ears
  fillStrokeCircle(ctx, cx - 24, cy - 64, 11, '#8D5838', 2.6);
  fillStrokeCircle(ctx, cx - 24, cy - 64, 5, '#D7A378', 1.6);
  fillStrokeCircle(ctx, cx + 24, cy - 64, 11, '#8D5838', 2.6);
  fillStrokeCircle(ctx, cx + 24, cy - 64, 5, '#D7A378', 1.6);
  fillStrokeCircle(ctx, cx, cy - 46, 30, '#8D5838', 3);
  // Snout
  fillStrokeEllipse(ctx, cx, cy - 36, 15, 11, 0, '#E4BC94', 2.2);
  fillStrokeEllipse(ctx, cx, cy - 41, 7, 5, 0, PALETTE.ink, 1.6);
  // Friendly smile
  setupInk(ctx, 2.2);
  ctx.beginPath();
  ctx.arc(cx, cy - 36, 7, 0.15, Math.PI - 0.15);
  ctx.stroke();
  drawEye(ctx, cx - 11, cy - 52, 5.2, 0.5, 0);
  drawEye(ctx, cx + 11, cy - 52, 5.2, 0.5, 0);

  // DIFFERENCE 4: Navy Conductor Cap (Panel A) vs Pink Birthday Cake with Lit Candle (Panel B)
  if (!isDiff) {
    fillStrokeRoundRect(ctx, cx - 28, cy - 82, 56, 10, 5, PALETTE.ink, 2.4);
    fillStrokePoly(
      ctx,
      [
        [cx - 24, cy - 80],
        [cx - 30, cy - 102],
        [cx + 30, cy - 102],
        [cx + 24, cy - 80],
      ],
      '#2A3F5F',
      2.6
    );
    fillStrokeRect(ctx, cx - 25, cy - 86, 50, 7, PALETTE.marigold, 2);
    fillStrokeCircle(ctx, cx, cy - 94, 5.5, PALETTE.marigold, 2);
  } else {
    // Tall pink frosted birthday cake balanced right on the bear's head!
    fillStrokeEllipse(ctx, cx, cy - 75, 32, 7, 0, PALETTE.cream, 2.4);
    fillStrokeRoundRect(ctx, cx - 25, cy - 104, 50, 29, 6, PALETTE.pink, 2.6);
    // White cream icing drips
    ctx.fillStyle = PALETTE.cream;
    ctx.beginPath();
    ctx.moveTo(cx - 25, cy - 104);
    ctx.lineTo(cx + 25, cy - 104);
    ctx.lineTo(cx + 25, cy - 92);
    for (let x = cx + 25; x > cx - 25; x -= 12.5) {
      ctx.quadraticCurveTo(x - 6.25, cy - 84, x - 12.5, cy - 92);
    }
    ctx.closePath();
    ctx.fill();
    setupInk(ctx, 2.2);
    ctx.stroke();
    // Striped candle & bright flame
    fillStrokeRect(ctx, cx - 4, cy - 124, 8, 20, PALETTE.cobalt, 2);
    fillStrokeEllipse(ctx, cx, cy - 132, 6, 9, 0, PALETTE.marigold, 2);
    fillStrokeEllipse(ctx, cx, cy - 130, 3, 5, 0, PALETTE.vermilion, 0);
  }
  ctx.restore();
}

function drawBenchAndCommuter(ctx, isDiff) {
  const bx = 468;
  const by = 326;
  ctx.save();
  drawShadow(ctx, bx, by + 32, 66, 12, 0.16);
  // Vintage mint station bench
  fillStrokeRoundRect(ctx, bx - 64, by - 46, 128, 34, 6, PALETTE.mint, 2.6);
  fillStrokeRoundRect(ctx, bx - 64, by - 6, 128, 16, 6, '#2E8B6A', 2.6);
  fillStrokeRect(ctx, bx - 54, by + 10, 12, 22, PALETTE.ink, 2);
  fillStrokeRect(ctx, bx + 42, by + 10, 12, 22, PALETTE.ink, 2);

  // Commuter sitting on bench (wearing mustard coat & fedora)
  fillStrokeRoundRect(ctx, bx - 22, by - 36, 44, 44, 14, PALETTE.marigold, 2.6);
  // Legs
  fillStrokeRoundRect(ctx, bx - 16, by + 6, 13, 28, 4, PALETTE.slate, 2.4);
  fillStrokeRoundRect(ctx, bx + 3, by + 6, 13, 28, 4, PALETTE.slate, 2.4);
  // Head & glasses
  fillStrokeCircle(ctx, bx, by - 54, 19, '#F7C9A2', 2.6);
  fillStrokeCircle(ctx, bx - 7, by - 54, 6, PALETTE.white, 2);
  fillStrokeCircle(ctx, bx + 7, by - 54, 6, PALETTE.white, 2);
  fillStrokeCircle(ctx, bx - 7, by - 54, 2.2, PALETTE.ink, 0);
  fillStrokeCircle(ctx, bx + 7, by - 54, 2.2, PALETTE.ink, 0);
  // Hat
  fillStrokeEllipse(ctx, bx, by - 71, 24, 6, 0, PALETTE.cocoa, 2.4);
  fillStrokeRoundRect(ctx, bx - 15, by - 88, 30, 18, 7, PALETTE.cocoa, 2.4);

  // DIFFERENCE 5: Open Newspaper (Panel A) vs Giant Open Vermilion Polka-Dot Umbrella Indoors (Panel B)
  if (!isDiff) {
    fillStrokePoly(
      ctx,
      [
        [bx - 36, by - 46],
        [bx, by - 38],
        [bx, by + 4],
        [bx - 36, by - 4],
      ],
      PALETTE.cream,
      2.6
    );
    fillStrokePoly(
      ctx,
      [
        [bx + 36, by - 46],
        [bx, by - 38],
        [bx, by + 4],
        [bx + 36, by - 4],
      ],
      '#F3E6C8',
      2.6
    );
    // Newspaper headline lines
    setupInk(ctx, 2.2);
    ctx.beginPath();
    ctx.moveTo(bx - 28, by - 32);
    ctx.lineTo(bx - 8, by - 28);
    ctx.moveTo(bx - 28, by - 22);
    ctx.lineTo(bx - 8, by - 18);
    ctx.moveTo(bx + 8, by - 28);
    ctx.lineTo(bx + 28, by - 32);
    ctx.moveTo(bx + 8, by - 18);
    ctx.lineTo(bx + 28, by - 22);
    ctx.stroke();
  } else {
    // Giant open vermilion umbrella with cream polka dots!
    setupInk(ctx, 3.6);
    ctx.beginPath();
    ctx.moveTo(bx + 12, by - 18);
    ctx.lineTo(bx + 2, by - 116);
    ctx.stroke();
    // Umbrella dome
    ctx.fillStyle = PALETTE.vermilion;
    ctx.beginPath();
    ctx.arc(bx + 2, by - 78, 56, Math.PI, 0);
    // Scalloped bottom edge
    ctx.quadraticCurveTo(bx + 40, by - 88, bx + 20, by - 78);
    ctx.quadraticCurveTo(bx + 2, by - 88, bx - 16, by - 78);
    ctx.quadraticCurveTo(bx - 34, by - 88, bx - 54, by - 78);
    ctx.closePath();
    ctx.fill();
    setupInk(ctx, 2.8);
    ctx.stroke();
    // Big cheerful white polka dots
    for (const [dx, dy] of [
      [-32, -96],
      [-6, -112],
      [24, -102],
      [2, -90],
      [38, -88],
    ]) {
      fillStrokeCircle(ctx, bx + dx, by + dy, 6, PALETTE.cream, 1.6);
    }
    // Tip
    fillStrokeCircle(ctx, bx + 2, by - 136, 4, PALETTE.marigold, 2);
  }
  ctx.restore();
}

function drawLuggageTrolley(ctx, isDiff) {
  const lx = 192;
  const ly = 486;
  ctx.save();
  drawShadow(ctx, lx, ly + 18, 68, 13, 0.22);

  // Brass trolley push handle & base
  setupInk(ctx, 4.5, PALETTE.marigold);
  ctx.beginPath();
  ctx.moveTo(lx - 58, ly + 4);
  ctx.lineTo(lx - 66, ly - 76);
  ctx.lineTo(lx - 48, ly - 76);
  ctx.stroke();
  setupInk(ctx, 2, PALETTE.ink);
  ctx.stroke();

  fillStrokeRoundRect(ctx, lx - 62, ly - 4, 124, 14, 5, PALETTE.marigold, 2.6);
  fillStrokeCircle(ctx, lx - 44, ly + 14, 11, PALETTE.ink, 2);
  fillStrokeCircle(ctx, lx - 44, ly + 14, 4, PALETTE.cream, 0);
  fillStrokeCircle(ctx, lx + 42, ly + 14, 11, PALETTE.ink, 2);
  fillStrokeCircle(ctx, lx + 42, ly + 14, 4, PALETTE.cream, 0);

  // Bottom big leather trunk
  fillStrokeRoundRect(ctx, lx - 48, ly - 46, 98, 42, 8, PALETTE.cocoa, 2.8);
  fillStrokeRect(ctx, lx - 28, ly - 46, 10, 42, PALETTE.marigold, 2);
  fillStrokeRect(ctx, lx + 18, ly - 46, 10, 42, PALETTE.marigold, 2);

  // Top suitcase (DIFFERENCE 6: Closed neat cobalt suitcase vs Popped open with tropical palm & pineapple!)
  if (!isDiff) {
    fillStrokeRoundRect(ctx, lx - 34, ly - 80, 74, 34, 8, PALETTE.cobalt, 2.8);
    // Travel stickers
    fillStrokeCircle(ctx, lx - 12, ly - 63, 8, PALETTE.marigold, 1.8);
    fillStrokeRoundRect(ctx, lx + 8, ly - 70, 18, 12, 3, PALETTE.vermilion, 1.8);
    // Top handle
    setupInk(ctx, 3.2);
    ctx.beginPath();
    ctx.arc(lx + 3, ly - 80, 11, Math.PI, 0);
    ctx.stroke();
  } else {
    // Open suitcase base + hinged lid
    fillStrokeRoundRect(ctx, lx - 34, ly - 68, 74, 22, 6, PALETTE.cobalt, 2.8);
    // Open tilted lid
    ctx.save();
    ctx.translate(lx - 34, ly - 66);
    ctx.rotate(-0.62);
    fillStrokeRoundRect(ctx, 0, -16, 70, 16, 6, PALETTE.cobalt, 2.6);
    ctx.restore();

    // Giant emerald palm fronds bursting out!
    const drawFrond = (angle, len) => {
      ctx.save();
      ctx.translate(lx + 4, ly - 68);
      ctx.rotate(angle);
      fillStrokeEllipse(ctx, len * 0.5, 0, len * 0.52, 11, 0, PALETTE.mint, 2.4);
      setupInk(ctx, 1.8);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len * 0.9, 0);
      ctx.stroke();
      ctx.restore();
    };
    drawFrond(-2.4, 54);
    drawFrond(-1.8, 56);
    drawFrond(-1.1, 56);
    drawFrond(-0.55, 52);

    // Bright yellow pineapple nestled in the middle!
    fillStrokeEllipse(ctx, lx + 8, ly - 76, 17, 22, 0.1, PALETTE.marigold, 2.6);
    setupInk(ctx, 1.6, '#B87414');
    ctx.beginPath();
    ctx.moveTo(lx - 4, ly - 88);
    ctx.lineTo(lx + 18, ly - 64);
    ctx.moveTo(lx + 18, ly - 88);
    ctx.lineTo(lx - 4, ly - 64);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStationPigeon(ctx, isDiff) {
  const px = 386;
  const py = 466;
  ctx.save();
  drawShadow(ctx, px, py + 24, 26, 8, 0.2);

  if (!isDiff) {
    // Panel A: Normal skinny orange pigeon legs
    setupInk(ctx, 3, PALETTE.tangerine);
    ctx.beginPath();
    ctx.moveTo(px - 6, py + 8);
    ctx.lineTo(px - 8, py + 22);
    ctx.lineTo(px - 15, py + 24);
    ctx.moveTo(px + 6, py + 8);
    ctx.lineTo(px + 8, py + 22);
    ctx.lineTo(px + 15, py + 24);
    ctx.stroke();
  } else {
    // Panel B: Oversized shiny RED RUBBER RAIN BOOTS!
    fillStrokeRoundRect(ctx, px - 18, py + 6, 14, 20, 4, PALETTE.vermilion, 2.4);
    fillStrokeEllipse(ctx, px - 7, py + 24, 12, 6, 0, PALETTE.vermilion, 2.4);
    fillStrokeRoundRect(ctx, px + 3, py + 6, 14, 20, 4, PALETTE.vermilion, 2.4);
    fillStrokeEllipse(ctx, px + 14, py + 24, 12, 6, 0, PALETTE.vermilion, 2.4);
    // Yellow boot soles
    fillStrokeRect(ctx, px - 18, py + 26, 22, 4, PALETTE.marigold, 1.6);
    fillStrokeRect(ctx, px + 3, py + 26, 22, 4, PALETTE.marigold, 1.6);
  }

  // Pigeon tail & plump body
  fillStrokePoly(
    ctx,
    [
      [px - 18, py - 2],
      [px - 38, py + 6],
      [px - 32, py + 15],
      [px - 14, py + 8],
    ],
    '#64748B',
    2.4
  );
  fillStrokeEllipse(ctx, px, py, 22, 16, -0.1, '#94A3B8', 2.8);
  // Wing & iridescent neck band
  fillStrokeEllipse(ctx, px - 4, py + 1, 14, 9, -0.1, '#64748B', 2.2);
  fillStrokeCircle(ctx, px + 14, py - 18, 12, '#94A3B8', 2.6);
  // Green sheen collar
  fillStrokeEllipse(ctx, px + 13, py - 8, 11, 5, 0.2, PALETTE.mint, 1.8);
  // Beak & eye
  fillStrokePoly(
    ctx,
    [
      [px + 24, py - 21],
      [px + 34, py - 17],
      [px + 24, py - 14],
    ],
    PALETTE.marigold,
    2
  );
  drawEye(ctx, px + 17, py - 20, 4, 0.8, 0, PALETTE.tangerine);

  if (isDiff) {
    // Dapper yellow bow tie on the pigeon!
    fillStrokePoly(
      ctx,
      [
        [px + 18, py - 4],
        [px + 6, py - 11],
        [px + 6, py + 3],
      ],
      PALETTE.marigold,
      2
    );
    fillStrokePoly(
      ctx,
      [
        [px + 18, py - 4],
        [px + 30, py - 11],
        [px + 30, py + 3],
      ],
      PALETTE.marigold,
      2
    );
    fillStrokeCircle(ctx, px + 18, py - 4, 4, PALETTE.vermilion, 1.8);
  }
  ctx.restore();
}

function drawNewsKiosk(ctx, isDiff) {
  const kx = 542;
  const ky = 418;
  ctx.save();
  // Kiosk base cabinet on far right
  fillStrokeRoundRect(ctx, kx - 52, ky + 14, 108, 112, 8, '#3B6F75', 3);
  fillStrokeRoundRect(ctx, kx - 42, ky + 28, 86, 84, 6, '#F7EAD2', 2.2);
  ctx.fillStyle = '#2F5D62';
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('NEWS', kx, ky + 58);
  ctx.fillText('& SNACKS', kx, ky + 78);

  // Wooden countertop
  fillStrokeRoundRect(ctx, kx - 58, ky + 4, 118, 14, 5, PALETTE.wood, 2.8);

  // Striped awning overhead
  const awY = ky - 82;
  for (let i = 0; i < 4; i++) {
    fillStrokeRoundRect(
      ctx,
      kx - 56 + i * 28,
      awY,
      28,
      28,
      6,
      i % 2 === 0 ? PALETTE.vermilion : PALETTE.cream,
      2.4
    );
  }

  // DIFFERENCE 8: Basket of shiny red apples (Panel A) vs Cheeky Turquoise Octopus in Jar (Panel B)
  if (!isDiff) {
    // Woven fruit basket filled with bright red apples
    fillStrokePoly(
      ctx,
      [
        [kx - 36, ky - 14],
        [kx + 32, ky - 14],
        [kx + 24, ky + 6],
        [kx - 28, ky + 6],
      ],
      PALETTE.woodLight,
      2.6
    );
    for (const [ax, ay] of [
      [-18, -20],
      [0, -22],
      [18, -19],
      [-9, -32],
      [10, -31],
    ]) {
      fillStrokeCircle(ctx, kx + ax, ky + ay, 11, PALETTE.vermilion, 2.4);
      fillStrokeEllipse(ctx, kx + ax + 4, ky + ay - 10, 5, 2.5, -0.5, PALETTE.mint, 1.5);
    }
  } else {
    // Glass jar with a bright cheerful TURQUOISE OCTOPUS waving tentacles!
    fillStrokeRoundRect(ctx, kx - 26, ky - 28, 52, 34, 10, 'rgba(175, 232, 250, 0.72)', 2.6);
    // Waving tentacles spilling out over counter
    const drawTentacle = (tx, ty, cx1, cy1, ex, ey) => {
      setupInk(ctx, 11, PALETTE.ink);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(cx1, cy1, ex, ey);
      ctx.stroke();
      setupInk(ctx, 6.5, PALETTE.teal);
      ctx.stroke();
    };
    drawTentacle(kx - 16, ky - 24, kx - 44, ky - 46, kx - 48, ky - 24);
    drawTentacle(kx - 12, ky - 18, kx - 40, ky - 8, kx - 44, ky + 12);
    drawTentacle(kx + 16, ky - 24, kx + 42, ky - 52, kx + 40, ky - 28);
    drawTentacle(kx + 14, ky - 16, kx + 38, ky - 4, kx + 34, ky + 14);

    // Big bulbous octopus head
    fillStrokeEllipse(ctx, kx, ky - 34, 24, 22, 0, PALETTE.teal, 2.8);
    drawGloss(ctx, kx - 4, ky - 36, 14, -2.5, -1.6, 3);
    drawEye(ctx, kx - 9, ky - 30, 5.5, 0, 0);
    drawEye(ctx, kx + 9, ky - 30, 5.5, 0, 0);
    // Happy smile
    setupInk(ctx, 2.2);
    ctx.beginPath();
    ctx.arc(kx, ky - 24, 6, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  ctx.restore();
}

export const SCENE_EXPRESS_PLATFORM = {
  id: 'express-platform',
  number: 2,
  title: 'Express Platform',
  shortTitle: 'Platform',
  tagline: 'All aboard the 09:15 departure to... somewhere unexpected.',
  accent: PALETTE.cobalt,
  diffs: [
    {
      id: 'heart-balloons',
      x: 108,
      y: 94,
      r: 52,
      label: 'Chimney Balloons',
      quip: 'This steam engine runs on pure romance and heart balloons!',
    },
    {
      id: 'train-mustache',
      x: 234,
      y: 274,
      r: 48,
      label: 'Locomotive Mustache',
      quip: 'The Express grew a distinguished handlebar mustache!',
    },
    {
      id: 'moon-board',
      x: 318,
      y: 88,
      r: 52,
      label: 'Moon Destination',
      quip: 'Next stop: the Moon at 99:99! Pack a spacesuit!',
    },
    {
      id: 'bear-cake',
      x: 328,
      y: 214,
      r: 46,
      label: 'Birthday Cake Hat',
      quip: 'Conductor Bear is balancing a lit birthday cake on his head!',
    },
    {
      id: 'indoor-umbrella',
      x: 470,
      y: 222,
      r: 54,
      label: 'Polka-Dot Umbrella',
      quip: 'Forecast under the station roof: 100% chance of polka dots!',
    },
    {
      id: 'tropical-suitcase',
      x: 196,
      y: 416,
      r: 52,
      label: 'Tropical Suitcase',
      quip: 'Someone tried to smuggle an entire island in their carry-on!',
    },
    {
      id: 'pigeon-boots',
      x: 386,
      y: 476,
      r: 46,
      label: 'Pigeon Rain Boots',
      quip: 'Fashion-forward station pigeon rocking red rain boots!',
    },
    {
      id: 'kiosk-octopus',
      x: 540,
      y: 392,
      r: 50,
      label: 'Kiosk Octopus',
      quip: 'Today’s station snack special is waving four tentacles at you!',
    },
  ],
  draw(ctx, isDiff) {
    drawPlatformBackground(ctx);
    drawDestinationBoard(ctx, isDiff);
    drawLocomotive(ctx, isDiff);
    drawBenchAndCommuter(ctx, isDiff);
    drawConductorBear(ctx, isDiff);
    drawLuggageTrolley(ctx, isDiff);
    drawStationPigeon(ctx, isDiff);
    drawNewsKiosk(ctx, isDiff);
    applyPaperGrain(ctx);
  },
};
