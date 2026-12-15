// Scenes 3 & 4 for Second Look v3:
// 3. Chaotic Kitchen
// 4. Sunny Grand Gallery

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
// SCENE 3: CHAOTIC KITCHEN
// ---------------------------------------------------------------------------

function drawKitchenBackground(ctx) {
  // Bright butter-cream kitchen wall with subtle subway tiles
  ctx.fillStyle = '#FFF6D8';
  ctx.fillRect(0, 0, SCENE_W, 342);

  ctx.strokeStyle = 'rgba(205, 178, 128, 0.42)';
  ctx.lineWidth = 1.4;
  for (let y = 26; y < 340; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SCENE_W, y);
    ctx.stroke();
    const off = ((y / 26) % 2) * 28;
    for (let x = off; x < SCENE_W; x += 56) {
      ctx.beginPath();
      ctx.moveTo(x, y - 26);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  }

  // Sunlit mint-and-cream checkered kitchen floor
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(0, 342, SCENE_W, SCENE_H - 342);
  const tileW = 48;
  const tileH = 34;
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 14; c++) {
      if ((r + c) % 2 === 0) {
        ctx.fillStyle = '#9ED8C1';
        ctx.fillRect(c * tileW - (r % 2) * 12, 342 + r * tileH, tileW, tileH);
      }
    }
  }
  setupInk(ctx, 2.8);
  ctx.beginPath();
  ctx.moveTo(0, 342);
  ctx.lineTo(SCENE_W, 342);
  ctx.stroke();
}

function drawPanRack(ctx, isDiff) {
  ctx.save();
  // Overhead black iron bar & ceiling chains
  setupInk(ctx, 3);
  ctx.beginPath();
  ctx.moveTo(118, 0);
  ctx.lineTo(118, 42);
  ctx.moveTo(274, 0);
  ctx.lineTo(274, 42);
  ctx.stroke();
  fillStrokeRoundRect(ctx, 96, 38, 200, 10, 5, '#2C2A3E', 2.4);

  const drawCopperSkillet = (x, y, rad) => {
    fillStrokeRoundRect(ctx, x - 4, y - 28, 8, 30, 3, PALETTE.cocoa, 2.2);
    fillStrokeCircle(ctx, x, y + 12, rad, '#D97236', 2.6);
    fillStrokeCircle(ctx, x, y + 12, rad - 7, '#F09D5E', 2);
    drawGloss(ctx, x, y + 12, rad - 12, -2.5, -1.6, 2.4);
  };

  // Left and right skillets are always copper
  drawCopperSkillet(132, 72, 22);
  drawCopperSkillet(260, 74, 20);

  // DIFFERENCE 1: Middle Copper Skillet (Panel A) vs Bright Yellow Tennis Racket (Panel B)
  const mx = 196;
  const my = 76;
  if (!isDiff) {
    drawCopperSkillet(mx, my, 25);
  } else {
    // Handle hanging down from hook
    fillStrokeRoundRect(ctx, mx - 5, my - 30, 10, 32, 4, PALETTE.cobalt, 2.2);
    // Throat
    fillStrokePoly(
      ctx,
      [
        [mx - 5, my],
        [mx + 5, my],
        [mx + 14, my + 12],
        [mx - 14, my + 12],
      ],
      PALETTE.marigold,
      2.2
    );
    // Oval yellow tennis racket head with crisp white string grid!
    fillStrokeEllipse(ctx, mx, my + 24, 24, 29, 0, PALETTE.marigold, 3);
    fillStrokeEllipse(ctx, mx, my + 24, 18, 23, 0, PALETTE.cream, 2);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(mx, my + 24, 17, 22, 0, 0, Math.PI * 2);
    ctx.clip();
    setupInk(ctx, 1.4, '#94A3B8');
    for (let dx = -12; dx <= 12; dx += 6) {
      ctx.beginPath();
      ctx.moveTo(mx + dx, my);
      ctx.lineTo(mx + dx, my + 48);
      ctx.stroke();
    }
    for (let dy = 6; dy <= 42; dy += 6) {
      ctx.beginPath();
      ctx.moveTo(mx - 20, my + dy);
      ctx.lineTo(mx + 20, my + dy);
      ctx.stroke();
    }
    ctx.restore();
    // Tiny neon green tennis ball stuck on the strings
    fillStrokeCircle(ctx, mx + 6, my + 28, 7.5, '#A3E635', 2);
  }
  ctx.restore();
}

function drawSpiceShelf(ctx, isDiff) {
  const sx = 416;
  const sy = 104;
  ctx.save();
  // Wooden shelf & brackets
  fillStrokeRoundRect(ctx, sx - 76, sy, 152, 12, 4, PALETTE.wood, 2.6);
  fillStrokePoly(
    ctx,
    [
      [sx - 62, sy + 12],
      [sx - 50, sy + 12],
      [sx - 62, sy + 28],
    ],
    PALETTE.cocoa,
    2
  );
  fillStrokePoly(
    ctx,
    [
      [sx + 62, sy + 12],
      [sx + 50, sy + 12],
      [sx + 62, sy + 28],
    ],
    PALETTE.cocoa,
    2
  );

  const drawJar = (x, color, label) => {
    fillStrokeRoundRect(ctx, x - 14, sy - 38, 28, 38, 6, color, 2.4);
    fillStrokeRoundRect(ctx, x - 11, sy - 46, 22, 9, 3, PALETTE.woodLight, 2.2);
    fillStrokeRoundRect(ctx, x - 10, sy - 24, 20, 14, 3, PALETTE.cream, 1.6);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '800 8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, sy - 14);
  };

  drawJar(sx - 52, PALETTE.vermilion, 'CHILI');
  drawJar(sx - 18, PALETTE.mint, 'HERB');

  // DIFFERENCE 2: Two more spice jars (Panel A) vs Giant Gleaming Gold Trophy Cup (Panel B)
  if (!isDiff) {
    drawJar(sx + 18, PALETTE.marigold, 'CURRY');
    drawJar(sx + 52, PALETTE.cobalt, 'SALT');
  } else {
    const tx = sx + 34;
    // Trophy base
    fillStrokeRoundRect(ctx, tx - 22, sy - 14, 44, 14, 3, PALETTE.cocoa, 2.4);
    fillStrokeRect(ctx, tx - 10, sy - 10, 20, 6, PALETTE.marigold, 1.4);
    // Stem
    fillStrokeRoundRect(ctx, tx - 6, sy - 28, 12, 14, 3, PALETTE.marigold, 2.2);
    // Trophy handles
    setupInk(ctx, 4.5, PALETTE.ink);
    ctx.beginPath();
    ctx.arc(tx - 20, sy - 48, 11, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tx + 20, sy - 48, 11, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    setupInk(ctx, 2, PALETTE.marigold);
    ctx.beginPath();
    ctx.arc(tx - 20, sy - 48, 11, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tx + 20, sy - 48, 11, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    // Trophy cup bowl
    fillStrokePoly(
      ctx,
      [
        [tx - 22, sy - 64],
        [tx + 22, sy - 64],
        [tx + 14, sy - 28],
        [tx - 14, sy - 28],
      ],
      PALETTE.marigold,
      2.6
    );
    drawSparkle(ctx, tx + 24, sy - 66, 8, PALETTE.butter);
  }
  ctx.restore();
}

function drawBrickOven(ctx, isDiff) {
  const ox = 82;
  const oy = 250;
  ctx.save();
  // Terracotta brick chimney & oven body
  fillStrokeRoundRect(ctx, ox - 68, oy - 110, 136, 210, 14, '#C85A3B', 3);
  // Subtle brick courses
  ctx.fillStyle = '#B24A2E';
  for (let row = 0; row < 8; row++) {
    const ry = oy - 98 + row * 24;
    for (let col = 0; col < 3; col++) {
      const rx = ox - 60 + col * 42 + (row % 2) * 14;
      if (rx < ox + 36) ctx.fillRect(rx, ry, 28, 12);
    }
  }
  // Stone hearth ledge
  fillStrokeRoundRect(ctx, ox - 74, oy + 26, 148, 18, 6, '#E4D5BC', 2.8);

  // Glowing arched hearth opening
  ctx.fillStyle = '#3B201A';
  ctx.beginPath();
  ctx.arc(ox, oy - 14, 48, Math.PI, 0);
  ctx.lineTo(ox + 48, oy + 26);
  ctx.lineTo(ox - 48, oy + 26);
  ctx.closePath();
  ctx.fill();
  setupInk(ctx, 3);
  ctx.stroke();

  // Warm orange glow inside hearth
  ctx.fillStyle = 'rgba(243, 129, 55, 0.32)';
  ctx.beginPath();
  ctx.arc(ox, oy + 12, 36, Math.PI, 0);
  ctx.fill();

  // DIFFERENCE 4: Golden Bread Loaf (Panel A) vs Pair of Cobalt Sneakers Baking (Panel B)
  if (!isDiff) {
    // Baking tray + big plump golden sourdough loaf
    fillStrokeRoundRect(ctx, ox - 38, oy + 16, 76, 8, 3, '#94A3B8', 2.2);
    ctx.fillStyle = '#E5A14B';
    ctx.beginPath();
    ctx.arc(ox, oy + 16, 30, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    setupInk(ctx, 2.6);
    ctx.stroke();
    // Artisan bread slash marks
    setupInk(ctx, 2.2, '#9A5A1C');
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.moveTo(ox + dx - 4, oy - 4);
      ctx.lineTo(ox + dx + 5, oy + 6);
      ctx.stroke();
    }
  } else {
    // Baking tray + bright COBALT HIGH-TOP SNEAKERS baking in the oven!
    fillStrokeRoundRect(ctx, ox - 38, oy + 16, 76, 8, 3, '#94A3B8', 2.2);
    const drawSneaker = (sx, sy, flip = 1) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(flip, 1);
      // Blue upper
      fillStrokePoly(
        ctx,
        [
          [-18, 0],
          [-16, -28],
          [0, -28],
          [6, -12],
          [22, -10],
          [24, 0],
        ],
        PALETTE.cobalt,
        2.4
      );
      // White rubber sole & toe cap
      fillStrokeRoundRect(ctx, -19, -5, 44, 7, 3, PALETTE.white, 2);
      fillStrokeCircle(ctx, 18, -5, 6, PALETTE.white, 1.8);
      // Crisp white laces
      setupInk(ctx, 2.2, PALETTE.white);
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(7, -20);
      ctx.moveTo(2, -16);
      ctx.lineTo(10, -14);
      ctx.stroke();
      ctx.restore();
    };
    drawSneaker(ox - 14, oy + 14, 1);
    drawSneaker(ox + 16, oy + 14, -1);
  }
  ctx.restore();
}

function drawFridge(ctx, isDiff) {
  const fx = 528;
  const fy = 244;
  ctx.save();
  drawShadow(ctx, fx, fy + 132, 62, 14, 0.18);
  // Retro rounded cream refrigerator
  fillStrokeRoundRect(ctx, fx - 58, fy - 122, 116, 250, 22, '#FAF0DA', 3);
  // Freezer divider seam
  setupInk(ctx, 2.6);
  ctx.beginPath();
  ctx.moveTo(fx - 58, fy - 24);
  ctx.lineTo(fx + 58, fy - 24);
  ctx.stroke();
  // Chrome handles
  fillStrokeRoundRect(ctx, fx - 46, fy - 70, 10, 32, 5, '#CBD5E1', 2.2);
  fillStrokeRoundRect(ctx, fx - 46, fy - 8, 10, 46, 5, '#CBD5E1', 2.2);

  // DIFFERENCE 6: Neat Magnet Letters EAT (Panel A) vs Giant Googly-Eyed Smiling Fridge Face (Panel B)
  if (!isDiff) {
    const letters = [
      { ch: 'E', x: fx - 14, y: fy - 80, bg: PALETTE.vermilion },
      { ch: 'A', x: fx + 12, y: fy - 76, bg: PALETTE.marigold },
      { ch: 'T', x: fx + 36, y: fy - 82, bg: PALETTE.cobalt },
    ];
    for (const l of letters) {
      fillStrokeRoundRect(ctx, l.x - 11, l.y - 13, 22, 26, 5, l.bg, 2);
      ctx.fillStyle = PALETTE.white;
      ctx.font = '900 16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(l.ch, l.x, l.y + 1);
    }
    // Little shopping list pinned on lower door
    fillStrokeRoundRect(ctx, fx - 10, fy + 16, 46, 56, 4, PALETTE.white, 2);
    fillStrokeCircle(ctx, fx + 13, fy + 16, 5, PALETTE.vermilion, 1.8);
    setupInk(ctx, 2, '#94A3B8');
    for (let dy = 32; dy <= 58; dy += 11) {
      ctx.beginPath();
      ctx.moveTo(fx - 2, fy + dy);
      ctx.lineTo(fx + 28, fy + dy);
      ctx.stroke();
    }
  } else {
    // Giant goofy googly eyes & huge cheerful red grin across the fridge!
    drawEye(ctx, fx - 12, fy - 70, 17, 3, 2);
    drawEye(ctx, fx + 26, fy - 70, 17, -3, 2);
    // Rosy cheeks
    fillStrokeCircle(ctx, fx - 26, fy - 44, 8, PALETTE.pink, 0);
    fillStrokeCircle(ctx, fx + 40, fy - 44, 8, PALETTE.pink, 0);
    // Giant laughing red mouth on lower door!
    ctx.fillStyle = PALETTE.vermilion;
    ctx.beginPath();
    ctx.arc(fx + 8, fy + 12, 34, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    setupInk(ctx, 2.8);
    ctx.stroke();
    // Big white cartoon teeth strip
    fillStrokeRect(ctx, fx - 22, fy + 12, 60, 11, PALETTE.white, 2.2);
    // Pink tongue
    fillStrokeEllipse(ctx, fx + 8, fy + 38, 16, 8, 0, PALETTE.pink, 2);
  }
  ctx.restore();
}

function drawChefFoxAndCounter(ctx, isDiff) {
  const cx = 318;
  const cy = 286;
  ctx.save();

  // CHEF FOX standing behind butcher-block counter
  // Pointy fox ears
  fillStrokePoly(
    ctx,
    [
      [cx - 28, cy - 58],
      [cx - 42, cy - 94],
      [cx - 8, cy - 74],
    ],
    PALETTE.tangerine,
    2.8
  );
  fillStrokePoly(
    ctx,
    [
      [cx + 28, cy - 58],
      [cx + 42, cy - 94],
      [cx + 8, cy - 74],
    ],
    PALETTE.tangerine,
    2.8
  );
  // Fox head
  fillStrokeEllipse(ctx, cx, cy - 48, 34, 28, 0, PALETTE.tangerine, 3);
  // White fox cheeks
  fillStrokeEllipse(ctx, cx - 16, cy - 36, 16, 12, -0.2, PALETTE.cream, 2);
  fillStrokeEllipse(ctx, cx + 16, cy - 36, 16, 12, 0.2, PALETTE.cream, 2);
  drawEye(ctx, cx - 12, cy - 52, 5.5, 0, -2);
  drawEye(ctx, cx + 12, cy - 52, 5.5, 0, -2);
  fillStrokeCircle(ctx, cx, cy - 40, 4.5, PALETTE.ink, 1.5);
  // Happy wide smile looking up at toss
  setupInk(ctx, 2.2);
  ctx.beginPath();
  ctx.arc(cx, cy - 36, 9, 0.15, Math.PI - 0.15);
  ctx.stroke();

  // Tall white Chef Toque perched slightly tilted
  fillStrokeRoundRect(ctx, cx - 22, cy - 84, 44, 14, 4, PALETTE.white, 2.6);
  fillStrokeCircle(ctx, cx - 14, cy - 92, 12, PALETTE.white, 2.4);
  fillStrokeCircle(ctx, cx, cy - 98, 15, PALETTE.white, 2.4);
  fillStrokeCircle(ctx, cx + 14, cy - 92, 12, PALETTE.white, 2.4);
  ctx.fillStyle = PALETTE.white;
  ctx.fillRect(cx - 18, cy - 94, 36, 14);

  // Chef jacket + red neckerchief + raised arms tossing!
  fillStrokeRoundRect(ctx, cx - 36, cy - 22, 72, 68, 18, PALETTE.white, 3);
  fillStrokePoly(
    ctx,
    [
      [cx - 16, cy - 22],
      [cx + 16, cy - 22],
      [cx, cy - 4],
    ],
    PALETTE.vermilion,
    2.2
  );
  // Raised arms
  fillStrokeEllipse(ctx, cx - 44, cy - 28, 12, 26, -0.5, PALETTE.white, 2.6);
  fillStrokeEllipse(ctx, cx + 44, cy - 28, 12, 26, 0.5, PALETTE.white, 2.6);
  fillStrokeCircle(ctx, cx - 54, cy - 48, 10, PALETTE.tangerine, 2.4);
  fillStrokeCircle(ctx, cx + 54, cy - 48, 10, PALETTE.tangerine, 2.4);

  // DIFFERENCE 3: Tossed Pizza Dough Disc (Panel A) vs Giant Striped Beach Ball (Panel B)
  const tx = cx;
  const ty = cy - 126;
  if (!isDiff) {
    // Spinning golden pizza dough + flour puffs
    fillStrokeEllipse(ctx, tx, ty, 44, 14, -0.1, '#F8DBA0', 2.8);
    fillStrokeEllipse(ctx, tx, ty, 33, 8, -0.1, '#FCECC8', 1.8);
    // Motion lines
    setupInk(ctx, 2, '#94A3B8');
    ctx.beginPath();
    ctx.arc(tx, ty + 14, 36, 0.2, 0.9);
    ctx.stroke();
  } else {
    // Giant colorful beach ball tossed overhead!
    fillStrokeCircle(ctx, tx, ty - 6, 30, PALETTE.white, 3);
    ctx.save();
    ctx.beginPath();
    ctx.arc(tx, ty - 6, 28.5, 0, Math.PI * 2);
    ctx.clip();
    // Colored beach ball panels
    ctx.fillStyle = PALETTE.vermilion;
    ctx.beginPath();
    ctx.moveTo(tx, ty - 6);
    ctx.arc(tx, ty - 6, 32, -Math.PI * 0.85, -Math.PI * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.cobalt;
    ctx.beginPath();
    ctx.moveTo(tx, ty - 6);
    ctx.arc(tx, ty - 6, 32, Math.PI * 0.1, Math.PI * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.marigold;
    ctx.beginPath();
    ctx.moveTo(tx, ty - 6);
    ctx.arc(tx, ty - 6, 32, Math.PI * 0.85, Math.PI * 1.15);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    fillStrokeCircle(ctx, tx, ty - 6, 30, null, 3);
    fillStrokeCircle(ctx, tx, ty - 6, 7, PALETTE.white, 2.2);
  }

  // Retro Mint Stove (Left-Center) + Butcher Block Counter (Center-Right)
  fillStrokeRoundRect(ctx, 136, 322, 122, 102, 10, '#6BC5A6', 3);
  fillStrokeRoundRect(ctx, 152, 358, 90, 52, 6, '#303448', 2.4);
  // Stove knobs
  for (let i = 0; i < 4; i++) {
    fillStrokeCircle(ctx, 158 + i * 26, 340, 6.5, PALETTE.cream, 2);
  }
  // Butcher block island
  fillStrokeRoundRect(ctx, 258, 322, 212, 102, 8, '#FAF0DA', 3);
  fillStrokeRoundRect(ctx, 252, 314, 224, 20, 6, PALETTE.woodLight, 3);
  // Cabinet doors & brass pulls
  fillStrokeRoundRect(ctx, 274, 346, 84, 64, 5, '#F0DFC0', 2.2);
  fillStrokeRoundRect(ctx, 370, 346, 84, 64, 5, '#F0DFC0', 2.2);
  fillStrokeCircle(ctx, 346, 376, 4.5, PALETTE.marigold, 1.8);
  fillStrokeCircle(ctx, 382, 376, 4.5, PALETTE.marigold, 1.8);

  // DIFFERENCE 5: Copper Stockpot on Stove — Carrots & Steam (Panel A) vs Spa Frog in Shower Cap (Panel B)
  const px = 196;
  const py = 296;
  if (!isDiff) {
    // Carrots & celery poking out
    fillStrokePoly(
      ctx,
      [
        [px - 22, py - 10],
        [px - 34, py - 46],
        [px - 14, py - 42],
      ],
      PALETTE.tangerine,
      2.4
    );
    fillStrokePoly(
      ctx,
      [
        [px + 14, py - 10],
        [px + 28, py - 48],
        [px + 38, py - 38],
      ],
      PALETTE.mint,
      2.4
    );
    // Gentle steam puffs
    drawCloud(ctx, px, py - 56, 0.52, 'rgba(255,255,255,0.88)');
  } else {
    // Happy bright GREEN FROG relaxing in the pot like a hot tub, wearing a pink shower cap!
    // Soap bubbles
    fillStrokeCircle(ctx, px - 28, py - 24, 9, '#D8F3FF', 2);
    fillStrokeCircle(ctx, px + 32, py - 30, 11, '#D8F3FF', 2);
    fillStrokeCircle(ctx, px + 26, py - 52, 7, '#D8F3FF', 1.8);
    // Frog head & happy eyes
    fillStrokeEllipse(ctx, px, py - 22, 28, 18, 0, '#59C169', 2.6);
    fillStrokeCircle(ctx, px - 14, py - 36, 10, '#59C169', 2.4);
    fillStrokeCircle(ctx, px + 14, py - 36, 10, '#59C169', 2.4);
    // Blissful closed happy arc eyes
    setupInk(ctx, 2.4);
    ctx.beginPath();
    ctx.arc(px - 14, py - 36, 5, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px + 14, py - 36, 5, Math.PI, 0);
    ctx.stroke();
    // Rosy frog cheeks & wide smile
    fillStrokeCircle(ctx, px - 17, py - 21, 5, PALETTE.pink, 0);
    fillStrokeCircle(ctx, px + 17, py - 21, 5, PALETTE.pink, 0);
    ctx.beginPath();
    ctx.arc(px, py - 21, 11, 0.15, Math.PI - 0.15);
    ctx.stroke();
    // Puffy pink polka-dot shower cap!
    fillStrokeEllipse(ctx, px, py - 46, 22, 13, 0, PALETTE.pink, 2.4);
    fillStrokeCircle(ctx, px - 9, py - 47, 3, PALETTE.white, 0);
    fillStrokeCircle(ctx, px + 7, py - 49, 3, PALETTE.white, 0);
    fillStrokeCircle(ctx, px, py - 42, 3, PALETTE.white, 0);
  }
  // Copper pot front wall (drawn after contents so frog/carrots sit INSIDE the pot!)
  fillStrokeRoundRect(ctx, px - 36, py - 14, 72, 42, 8, '#D97236', 2.8);
  fillStrokeRoundRect(ctx, px - 42, py - 18, 84, 9, 4, '#F09D5E', 2.4);
  drawGloss(ctx, px - 14, py + 8, 12, -2.5, -1.5, 3);

  // DIFFERENCE 7: Countertop Fruit Bowl — Apples & Bananas (Panel A) vs Sleeping Tabby Kitten (Panel B)
  const bx = 418;
  const by = 314;
  if (!isDiff) {
    // Bright bananas & red apples
    ctx.save();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.4;
    ctx.fillStyle = PALETTE.marigold;
    ctx.beginPath();
    ctx.arc(bx + 12, by - 22, 22, Math.PI * 1.1, Math.PI * 1.95);
    ctx.quadraticCurveTo(bx + 16, by - 14, bx - 6, by - 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    fillStrokeCircle(ctx, bx - 14, by - 24, 13, PALETTE.vermilion, 2.4);
    fillStrokeCircle(ctx, bx + 6, by - 26, 13, PALETTE.vermilion, 2.4);
    fillStrokeCircle(ctx, bx - 3, by - 36, 12, '#65C466', 2.4);
  } else {
    // Cozy curled-up sleeping ORANGE TABBY KITTEN filling the fruit bowl!
    fillStrokeEllipse(ctx, bx, by - 20, 30, 18, 0, PALETTE.tangerine, 2.6);
    // Tabby stripes on back
    setupInk(ctx, 2.4, '#C6531A');
    ctx.beginPath();
    ctx.moveTo(bx - 10, by - 35);
    ctx.lineTo(bx - 6, by - 24);
    ctx.moveTo(bx + 2, by - 36);
    ctx.lineTo(bx + 4, by - 24);
    ctx.stroke();
    // Cute cat head resting on rim with ears & sleepy eyes
    fillStrokePoly(
      ctx,
      [
        [bx - 26, by - 28],
        [bx - 30, by - 46],
        [bx - 14, by - 36],
      ],
      PALETTE.tangerine,
      2.4
    );
    fillStrokePoly(
      ctx,
      [
        [bx - 4, by - 28],
        [bx, by - 46],
        [bx - 16, by - 36],
      ],
      PALETTE.tangerine,
      2.4
    );
    fillStrokeCircle(ctx, bx - 15, by - 24, 15, PALETTE.tangerine, 2.6);
    setupInk(ctx, 2.2);
    ctx.beginPath();
    ctx.arc(bx - 21, by - 24, 4, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bx - 9, by - 24, 4, 0.2, Math.PI - 0.2);
    ctx.stroke();
    fillStrokeCircle(ctx, bx - 15, by - 19, 2.5, PALETTE.pink, 1.4);
    // Tiny floating Zzz
    ctx.fillStyle = PALETTE.cobalt;
    ctx.font = '900 13px system-ui, sans-serif';
    ctx.fillText('Z', bx + 20, by - 42);
    ctx.font = '900 10px system-ui, sans-serif';
    ctx.fillText('z', bx + 31, by - 50);
  }
  // Turquoise bowl front
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.arc(bx, by - 16, 34, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  setupInk(ctx, 2.8);
  ctx.stroke();
  fillStrokeRect(ctx, bx - 18, by + 12, 36, 7, PALETTE.teal, 2.4);

  ctx.restore();
}

function drawKitchenFloorProp(ctx, isDiff) {
  const lx = 332;
  const ly = 472;
  ctx.save();
  // Warm woven kitchen runner mat always present
  fillStrokeRoundRect(ctx, lx - 86, ly - 24, 172, 54, 14, '#F5D59B', 2.6);
  fillStrokeRoundRect(ctx, lx - 74, ly - 14, 148, 34, 8, '#E6B972', 1.8);

  // DIFFERENCE 8: Tidy Milk Saucer (Panel A) vs Giant Runaway Vermilion Lobster (Panel B)
  if (!isDiff) {
    drawShadow(ctx, lx, ly + 10, 32, 9, 0.16);
    fillStrokeEllipse(ctx, lx, ly + 4, 34, 13, 0, PALETTE.cobalt, 2.6);
    fillStrokeEllipse(ctx, lx, ly + 1, 24, 8, 0, PALETTE.white, 2);
  } else {
    drawShadow(ctx, lx, ly + 16, 48, 12, 0.2);
    // Lobster tail fan (left)
    fillStrokeEllipse(ctx, lx - 44, ly + 2, 16, 12, -0.2, PALETTE.vermilion, 2.4);
    // Segmented lobster body
    fillStrokeEllipse(ctx, lx - 22, ly + 2, 18, 14, 0, PALETTE.vermilion, 2.6);
    fillStrokeEllipse(ctx, lx + 4, ly, 24, 17, 0, PALETTE.vermilion, 2.8);
    // Little scurrying legs
    setupInk(ctx, 2.8, PALETTE.vermilion);
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.moveTo(lx + dx, ly + 14);
      ctx.lineTo(lx + dx - 4, ly + 26);
      ctx.stroke();
    }
    // Giant raised snapping claws!
    fillStrokeEllipse(ctx, lx + 42, ly - 20, 18, 11, -0.45, PALETTE.vermilion, 2.6);
    fillStrokeEllipse(ctx, lx + 46, ly + 12, 17, 10, 0.35, PALETTE.vermilion, 2.6);
    // Antennae
    setupInk(ctx, 2.4);
    ctx.beginPath();
    ctx.moveTo(lx + 22, ly - 10);
    ctx.quadraticCurveTo(lx + 44, ly - 38, lx + 64, ly - 30);
    ctx.moveTo(lx + 24, ly - 4);
    ctx.quadraticCurveTo(lx + 48, ly - 24, lx + 66, ly - 12);
    ctx.stroke();
    // Big goofy stalk eyes
    drawEye(ctx, lx + 20, ly - 12, 5.8, 1, 0);
    drawEye(ctx, lx + 28, ly - 4, 5.8, 1, 0);
  }
  ctx.restore();
}

export const SCENE_CHAOTIC_KITCHEN = {
  id: 'chaotic-kitchen',
  number: 3,
  title: 'Chaotic Kitchen',
  shortTitle: 'Kitchen',
  tagline: 'Chef Fox promises dinner is completely under control.',
  accent: PALETTE.tangerine,
  diffs: [
    {
      id: 'tennis-racket',
      x: 196,
      y: 84,
      r: 46,
      label: 'Tennis Racket',
      quip: 'Chef Fox serves aces instead of omelettes on the pan rack!',
    },
    {
      id: 'gold-trophy',
      x: 446,
      y: 72,
      r: 48,
      label: 'Golden Trophy',
      quip: 'First place in World Championship Spice Misplacement!',
    },
    {
      id: 'beach-ball',
      x: 318,
      y: 158,
      r: 48,
      label: 'Tossed Beach Ball',
      quip: 'That pizza dough looks suspiciously inflatable!',
    },
    {
      id: 'oven-sneakers',
      x: 82,
      y: 238,
      r: 50,
      label: 'Baked Sneakers',
      quip: 'Nothing beats the fresh aroma of oven-baked high-tops!',
    },
    {
      id: 'spa-frog',
      x: 196,
      y: 268,
      r: 48,
      label: 'Hot-Tub Frog',
      quip: 'Waiter, there is a very relaxed frog in a shower cap in my soup!',
    },
    {
      id: 'googly-fridge',
      x: 528,
      y: 214,
      r: 52,
      label: 'Smiling Fridge',
      quip: 'The refrigerator is staring right back at you!',
    },
    {
      id: 'bowl-kitten',
      x: 418,
      y: 292,
      r: 46,
      label: 'Fruit-Bowl Kitten',
      quip: 'If I fits, I sits — even in the centerpiece fruit bowl!',
    },
    {
      id: 'runaway-lobster',
      x: 332,
      y: 472,
      r: 52,
      label: 'Runaway Lobster',
      quip: 'Tonight’s seafood special just made a break for the exit!',
    },
  ],
  draw(ctx, isDiff) {
    drawKitchenBackground(ctx);
    drawPanRack(ctx, isDiff);
    drawSpiceShelf(ctx, isDiff);
    drawBrickOven(ctx, isDiff);
    drawFridge(ctx, isDiff);
    drawChefFoxAndCounter(ctx, isDiff);
    drawKitchenFloorProp(ctx, isDiff);
    applyPaperGrain(ctx);
  },
};

// ---------------------------------------------------------------------------
// SCENE 4: SUNNY GRAND GALLERY
// ---------------------------------------------------------------------------

function drawGalleryBackground(ctx, isDiff) {
  // Bright airy gallery rotunda walls (warm sage-ivory)
  ctx.fillStyle = '#EEF4E6';
  ctx.fillRect(0, 0, SCENE_W, 354);

  // Decorative architectural pilasters
  fillStrokeRect(ctx, 152, 0, 22, 354, '#DFEAD2', 2);
  fillStrokeRect(ctx, 426, 0, 22, 354, '#DFEAD2', 2);
  // Wainscot trim
  fillStrokeRect(ctx, -4, 330, SCENE_W + 8, 24, '#D5C7A7', 2.4);

  // Warm sunlit marble gallery floor
  ctx.fillStyle = '#F7EBD2';
  ctx.fillRect(0, 354, SCENE_W, SCENE_H - 354);
  // Subtle geometric diamond floor bands
  ctx.fillStyle = 'rgba(209, 178, 128, 0.35)';
  for (let x = 20; x < SCENE_W; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 384);
    ctx.lineTo(x + 32, 412);
    ctx.lineTo(x, 440);
    ctx.lineTo(x - 32, 412);
    ctx.closePath();
    ctx.fill();
  }

  // DIFFERENCE 1: Wide Arched Skylight Overhead — Clouds (Panel A) vs Red Biplane Towing "HI!" Banner (Panel B)
  ctx.save();
  ctx.beginPath();
  ctx.arc(300, 114, 126, Math.PI, 0);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#8AD2F4';
  ctx.fillRect(170, 0, 260, 120);
  drawCloud(ctx, 226, 78, 0.72, PALETTE.white);
  if (!isDiff) {
    drawCloud(ctx, 356, 66, 0.85, PALETTE.white);
  } else {
    // Bright red vintage biplane flying left-to-right towing yellow "HI!" banner!
    const px = 356;
    const py = 58;
    // Banner tow rope & wavy yellow banner
    setupInk(ctx, 2);
    ctx.beginPath();
    ctx.moveTo(px - 22, py + 4);
    ctx.lineTo(px - 44, py + 4);
    ctx.stroke();
    fillStrokeRoundRect(ctx, px - 102, py - 11, 58, 28, 5, PALETTE.marigold, 2.2);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '900 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HI!', px - 73, py + 4);

    // Biplane fuselage & wings
    fillStrokeEllipse(ctx, px, py + 4, 24, 8, 0, PALETTE.vermilion, 2.4);
    fillStrokePoly(
      ctx,
      [
        [px - 22, py + 4],
        [px - 30, py - 10],
        [px - 16, py - 4],
      ],
      PALETTE.vermilion,
      2.2
    );
    fillStrokeRoundRect(ctx, px - 10, py - 12, 26, 7, 3, PALETTE.cream, 2.2);
    fillStrokeRoundRect(ctx, px - 10, py + 8, 26, 7, 3, PALETTE.cream, 2.2);
    // Spinning propeller
    fillStrokeEllipse(ctx, px + 26, py + 4, 3.5, 13, 0, PALETTE.butter, 2);
  }
  ctx.restore();

  // Skylight frame & radial spokes
  setupInk(ctx, 3.2);
  ctx.beginPath();
  ctx.arc(300, 114, 126, Math.PI, 0);
  ctx.closePath();
  ctx.stroke();
  for (const ang of [Math.PI * 1.25, Math.PI * 1.5, Math.PI * 1.75]) {
    ctx.beginPath();
    ctx.moveTo(300, 114);
    ctx.lineTo(300 + Math.cos(ang) * 126, 114 + Math.sin(ang) * 126);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMasterpieceFrame(ctx, isDiff) {
  const fx = 80;
  const fy = 166;
  ctx.save();
  drawShadow(ctx, fx + 4, fy + 5, 56, 66, 0.14);
  // Ornate gilded rectangular museum frame
  fillStrokeRoundRect(ctx, fx - 54, fy - 64, 108, 128, 8, PALETTE.marigold, 3);
  fillStrokeRect(ctx, fx - 42, fy - 52, 84, 104, isDiff ? '#8AD0F0' : '#4E7A94', 2.4);

  // DIFFERENCE 2: Sunflower Bouquet (Panel A) vs Giant Towering Cheeseburger (Panel B)
  if (!isDiff) {
    // Classic sunflower vase painting
    fillStrokeEllipse(ctx, fx, fy + 24, 22, 24, 0, '#D98E46', 2.4);
    fillStrokeRoundRect(ctx, fx - 12, fy - 4, 24, 10, 4, '#E8AA66', 2);
    // Green stems
    setupInk(ctx, 3, PALETTE.mint);
    ctx.beginPath();
    ctx.moveTo(fx, fy - 4);
    ctx.lineTo(fx - 16, fy - 24);
    ctx.moveTo(fx, fy - 4);
    ctx.lineTo(fx + 2, fy - 34);
    ctx.moveTo(fx, fy - 4);
    ctx.lineTo(fx + 18, fy - 22);
    ctx.stroke();
    // Three bright golden sunflowers
    for (const [sx, sy, r] of [
      [fx - 16, fy - 24, 13],
      [fx + 2, fy - 34, 15],
      [fx + 18, fy - 20, 12],
    ]) {
      fillStrokeCircle(ctx, sx, sy, r, PALETTE.marigold, 2.2);
      fillStrokeCircle(ctx, sx, sy, r * 0.48, PALETTE.cocoa, 1.8);
    }
  } else {
    // Iconic towering museum-grade DOUBLE CHEESEBURGER!
    // Bottom bun
    fillStrokeRoundRect(ctx, fx - 32, fy + 20, 64, 16, 7, '#E5A14B', 2.4);
    // Patty 1 & melted cheddar
    fillStrokeRoundRect(ctx, fx - 34, fy + 9, 68, 13, 6, '#6E3B26', 2.4);
    fillStrokePoly(
      ctx,
      [
        [fx - 34, fy + 9],
        [fx + 34, fy + 9],
        [fx + 20, fy + 20],
        [fx, fy + 12],
        [fx - 18, fy + 21],
      ],
      PALETTE.marigold,
      2
    );
    // Crisp green lettuce wave + red tomato
    fillStrokeRoundRect(ctx, fx - 36, fy - 1, 72, 11, 5, '#59C169', 2.2);
    fillStrokeRoundRect(ctx, fx - 30, fy - 11, 60, 10, 4, PALETTE.vermilion, 2.2);
    // Top sesame dome bun!
    ctx.fillStyle = '#E5A14B';
    ctx.beginPath();
    ctx.arc(fx, fy - 10, 32, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    setupInk(ctx, 2.6);
    ctx.stroke();
    // Sesame seeds
    ctx.fillStyle = PALETTE.cream;
    for (const [dx, dy] of [
      [-14, -24],
      [0, -30],
      [14, -23],
      [-6, -18],
      [8, -18],
    ]) {
      ctx.beginPath();
      ctx.ellipse(fx + dx, fy + dy, 3.2, 1.8, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawMarbleBust(ctx, isDiff) {
  const bx = 114;
  const by = 376;
  ctx.save();
  drawShadow(ctx, bx, by + 98, 42, 11, 0.2);
  // Fluted marble pedestal
  fillStrokeRoundRect(ctx, bx - 36, by + 76, 72, 18, 4, '#ECE6D8', 2.6);
  fillStrokeRect(ctx, bx - 26, by, 52, 76, '#F6F2E8', 2.6);
  fillStrokeRoundRect(ctx, bx - 34, by - 12, 68, 14, 4, '#ECE6D8', 2.6);
  setupInk(ctx, 1.8, '#C8C0B0');
  for (const dx of [-14, 0, 14]) {
    ctx.beginPath();
    ctx.moveTo(bx + dx, by + 4);
    ctx.lineTo(bx + dx, by + 72);
    ctx.stroke();
  }

  // Classical white marble bust shoulders & head
  fillStrokePoly(
    ctx,
    [
      [bx - 28, by - 12],
      [bx - 22, by - 36],
      [bx + 22, by - 36],
      [bx + 28, by - 12],
    ],
    PALETTE.white,
    2.6
  );
  fillStrokeRect(ctx, bx - 8, by - 46, 16, 14, '#F4F1EA', 2.2);
  fillStrokeEllipse(ctx, bx, by - 64, 21, 24, 0, PALETTE.white, 2.8);
  // Curly Greco-Roman hair curls
  for (const [dx, dy] of [
    [-18, -76],
    [-10, -86],
    [2, -88],
    [14, -84],
    [20, -74],
  ]) {
    fillStrokeCircle(ctx, bx + dx, by + dy, 8.5, '#EBE6DA', 2.2);
  }
  // Solemn sculpted eyebrows & nose
  setupInk(ctx, 2);
  ctx.beginPath();
  ctx.moveTo(bx - 12, by - 68);
  ctx.lineTo(bx - 3, by - 66);
  ctx.moveTo(bx + 12, by - 68);
  ctx.lineTo(bx + 3, by - 66);
  ctx.moveTo(bx, by - 66);
  ctx.lineTo(bx + 2, by - 56);
  ctx.stroke();

  // DIFFERENCE 3: Solemn marble mouth (Panel A) vs Giant Shiny Pink Bubblegum Bubble (Panel B)
  if (!isDiff) {
    setupInk(ctx, 2);
    ctx.beginPath();
    ctx.moveTo(bx - 7, by - 50);
    ctx.lineTo(bx + 7, by - 50);
    ctx.stroke();
  } else {
    fillStrokeCircle(ctx, bx + 18, by - 46, 22, '#F472B6', 2.8);
    drawGloss(ctx, bx + 16, by - 48, 14, -2.5, -1.5, 4);
    fillStrokeCircle(ctx, bx + 26, by - 38, 3.5, 'rgba(255,255,255,0.7)', 0);
  }
  ctx.restore();
}

function drawTRexExhibit(ctx, isDiff) {
  const tx = 294;
  const ty = 324;
  ctx.save();
  drawShadow(ctx, tx, ty + 116, 108, 22, 0.2);

  // Crimson velvet museum display plinth
  fillStrokeRoundRect(ctx, tx - 92, ty + 52, 184, 58, 10, PALETTE.vermilion, 3);
  fillStrokeRoundRect(ctx, tx - 98, ty + 42, 196, 16, 6, PALETTE.marigold, 2.8);
  fillStrokeRoundRect(ctx, tx - 98, ty + 104, 196, 14, 5, '#B63428', 2.8);

  // Brass display support posts
  fillStrokeRect(ctx, tx - 30, ty - 14, 8, 56, PALETTE.marigold, 2);
  fillStrokeRect(ctx, tx + 24, ty - 28, 8, 70, PALETTE.marigold, 2);

  // T-REX SKELETON (chunky cream cartoon fossils!)
  const bone = '#FFF6DF';
  // Curving tail bones (left)
  for (let i = 0; i < 6; i++) {
    const bx = tx - 44 - i * 13;
    const by = ty - 24 - Math.sin(i * 0.5) * 14;
    fillStrokeCircle(ctx, bx, by, 10 - i * 1.1, bone, 2.2);
  }
  // Ribcage & spine
  fillStrokeEllipse(ctx, tx - 4, ty - 38, 42, 26, -0.2, bone, 2.8);
  setupInk(ctx, 3, PALETTE.ink);
  for (const rx of [-22, -8, 6, 20]) {
    ctx.beginPath();
    ctx.moveTo(tx + rx, ty - 58);
    ctx.quadraticCurveTo(tx + rx - 6, ty - 34, tx + rx + 2, ty - 16);
    ctx.stroke();
  }
  // Hind skeletal legs & big clawed feet
  fillStrokeRoundRect(ctx, tx - 30, ty - 12, 18, 36, 7, bone, 2.6);
  fillStrokeRoundRect(ctx, tx - 26, ty + 16, 14, 26, 5, bone, 2.4);
  fillStrokeEllipse(ctx, tx - 14, ty + 40, 18, 7, 0, bone, 2.4);
  fillStrokeRoundRect(ctx, tx + 8, ty - 10, 18, 36, 7, bone, 2.6);
  fillStrokeRoundRect(ctx, tx + 12, ty + 16, 14, 26, 5, bone, 2.4);
  fillStrokeEllipse(ctx, tx + 24, ty + 40, 18, 7, 0, bone, 2.4);
  // Comically tiny T-Rex arms!
  fillStrokeRoundRect(ctx, tx + 32, ty - 32, 18, 8, 4, bone, 2.2);

  // Neck vertebrae
  fillStrokeRoundRect(ctx, tx + 20, ty - 96, 18, 46, 7, bone, 2.6);

  // Giant T-Rex Skull!
  const hx = tx + 20;
  const hy = ty - 118;
  // Lower jaw & teeth
  fillStrokePoly(
    ctx,
    [
      [hx - 14, hy + 18],
      [hx + 46, hy + 28],
      [hx + 40, hy + 38],
      [hx - 20, hy + 30],
    ],
    bone,
    2.6
  );
  // Upper skull & snout
  fillStrokeRoundRect(ctx, hx - 26, hy - 22, 78, 38, 14, bone, 3);
  // Zigzag teeth
  fillStrokePoly(
    ctx,
    [
      [hx + 2, hy + 16],
      [hx + 8, hy + 26],
      [hx + 14, hy + 16],
      [hx + 20, hy + 26],
      [hx + 26, hy + 16],
      [hx + 32, hy + 26],
      [hx + 38, hy + 16],
    ],
    PALETTE.white,
    2
  );
  // Nostril
  fillStrokeCircle(ctx, hx + 38, hy - 8, 4.5, PALETTE.ink, 0);

  // DIFFERENCE 4: Plain Skull Eye Socket (Panel A) vs Giant Pink Star Sunglasses & Bow Tie (Panel B)
  if (!isDiff) {
    fillStrokeEllipse(ctx, hx + 2, hy - 6, 11, 10, -0.1, '#3B3652', 2.4);
    fillStrokeEllipse(ctx, hx - 14, hy - 4, 6, 8, 0, '#3B3652', 2);
  } else {
    // Giant bright pink STAR-SHAPED SUNGLASSES!
    const drawStarLens = (sx, sy, outerR) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.fillStyle = '#EC4899';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? outerR : outerR * 0.48;
        const x = Math.cos(ang) * r;
        const y = Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      setupInk(ctx, 2.6);
      ctx.stroke();
      ctx.restore();
    };
    drawStarLens(hx - 4, hy - 6, 18);
    drawStarLens(hx + 24, hy - 8, 18);
    setupInk(ctx, 3.2, '#EC4899');
    ctx.beginPath();
    ctx.moveTo(hx + 8, hy - 7);
    ctx.lineTo(hx + 12, hy - 7);
    ctx.stroke();

    // Polka-dot teal bow tie around T-Rex neck!
    const bx = tx + 32;
    const by = ty - 68;
    fillStrokePoly(
      ctx,
      [
        [bx, by],
        [bx - 22, by - 14],
        [bx - 22, by + 14],
      ],
      PALETTE.teal,
      2.4
    );
    fillStrokePoly(
      ctx,
      [
        [bx, by],
        [bx + 22, by - 14],
        [bx + 22, by + 14],
      ],
      PALETTE.teal,
      2.4
    );
    fillStrokeCircle(ctx, bx, by, 7, PALETTE.marigold, 2.2);
  }

  // DIFFERENCE 5: Brass Museum Plaque (Panel A) vs Giant Hatching Teal Dino Egg & Baby Chick (Panel B)
  const ex = tx - 4;
  const ey = ty + 132;
  if (!isDiff) {
    fillStrokeRoundRect(ctx, ex - 60, ey - 58, 120, 34, 6, PALETTE.marigold, 2.4);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '900 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('T. REX · 66M BCE', ex, ey - 41);
  } else {
    // Velvet floor pillow + Giant speckled teal egg cracking open with yellow baby chick!
    drawShadow(ctx, ex, ey + 18, 48, 12, 0.22);
    fillStrokeEllipse(ctx, ex, ey + 10, 44, 14, 0, PALETTE.plum, 2.6);
    // Cute yellow baby chick popping out!
    fillStrokeCircle(ctx, ex, ey - 24, 19, PALETTE.marigold, 2.6);
    // Tuft of feathers
    setupInk(ctx, 2.4);
    ctx.beginPath();
    ctx.moveTo(ex - 4, ey - 43);
    ctx.lineTo(ex - 8, ey - 52);
    ctx.moveTo(ex + 2, ey - 43);
    ctx.lineTo(ex + 6, ey - 53);
    ctx.stroke();
    drawEye(ctx, ex - 7, ey - 26, 4.2, 0, 0);
    drawEye(ctx, ex + 7, ey - 26, 4.2, 0, 0);
    fillStrokePoly(
      ctx,
      [
        [ex - 5, ey - 20],
        [ex + 5, ey - 20],
        [ex, ey - 13],
      ],
      PALETTE.tangerine,
      1.8
    );
    // Cracked teal egg bottom shell with spots
    ctx.fillStyle = '#38B2AC';
    ctx.beginPath();
    ctx.moveTo(ex - 28, ey - 14);
    ctx.lineTo(ex - 16, ey - 4);
    ctx.lineTo(ex - 4, ey - 15);
    ctx.lineTo(ex + 10, ey - 3);
    ctx.lineTo(ex + 28, ey - 14);
    ctx.arc(ex, ey - 10, 28, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    setupInk(ctx, 2.6);
    ctx.stroke();
    fillStrokeCircle(ctx, ex - 10, ey + 4, 4.5, PALETTE.butter, 1.4);
    fillStrokeCircle(ctx, ex + 12, ey + 2, 5.5, PALETTE.butter, 1.4);
  }
  ctx.restore();
}

function drawVaseColumn(ctx, isDiff) {
  const cx = 424;
  const cy = 354;
  ctx.save();
  // Slim marble display column
  fillStrokeRect(ctx, cx - 20, cy - 36, 40, 62, '#F4EFE3', 2.4);
  fillStrokeRoundRect(ctx, cx - 26, cy - 46, 52, 12, 4, '#E7E0D0', 2.4);

  // DIFFERENCE 6: Terracotta Greek Amphora (Panel A) vs Bright Yellow Rubber Boot with Daisies (Panel B)
  const vx = cx;
  const vy = cy - 46;
  if (!isDiff) {
    // Classic terracotta Greek vase with twin handles
    setupInk(ctx, 3.2);
    ctx.beginPath();
    ctx.arc(vx - 18, vy - 38, 10, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(vx + 18, vy - 38, 10, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    fillStrokeEllipse(ctx, vx, vy - 28, 22, 26, 0, '#D46B3E', 2.6);
    fillStrokeRect(ctx, vx - 18, vy - 32, 36, 8, PALETTE.ink, 1.8);
    fillStrokeRoundRect(ctx, vx - 11, vy - 62, 22, 14, 4, '#D46B3E', 2.4);
    fillStrokeRoundRect(ctx, vx - 16, vy - 68, 32, 8, 3, '#E88556', 2.4);
  } else {
    // Daisies popping out of a bright yellow rubber rain boot!
    const drawDaisy = (dx, dy) => {
      setupInk(ctx, 2.4, PALETTE.mint);
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.lineTo(vx, vy - 44);
      ctx.stroke();
      for (let a = 0; a < 6; a++) {
        const ang = (a * Math.PI) / 3;
        fillStrokeCircle(ctx, dx + Math.cos(ang) * 7, dy + Math.sin(ang) * 7, 4.5, PALETTE.white, 1.5);
      }
      fillStrokeCircle(ctx, dx, dy, 4.5, PALETTE.marigold, 1.5);
    };
    drawDaisy(vx - 16, vy - 68);
    drawDaisy(vx + 2, vy - 78);
    drawDaisy(vx + 18, vy - 66);

    // Chunky yellow rain boot
    fillStrokePoly(
      ctx,
      [
        [vx - 14, vy - 48],
        [vx + 10, vy - 48],
        [vx + 10, vy - 18],
        [vx + 26, vy - 14],
        [vx + 26, vy],
        [vx - 16, vy],
      ],
      PALETTE.marigold,
      2.6
    );
    fillStrokeRect(ctx, vx - 17, vy - 6, 44, 6, PALETTE.vermilion, 2);
  }
  ctx.restore();
}

function drawKnightArmor(ctx, isDiff) {
  const kx = 530;
  const ky = 276;
  ctx.save();
  // Wooden display plinth on far right
  fillStrokeRoundRect(ctx, kx - 46, ky + 66, 92, 26, 6, PALETTE.cocoa, 2.8);

  // Silver armored legs & boots
  fillStrokeRoundRect(ctx, kx - 22, ky + 20, 17, 46, 6, '#CBD5E1', 2.6);
  fillStrokeRoundRect(ctx, kx + 5, ky + 20, 17, 46, 6, '#CBD5E1', 2.6);
  // Breastplate torso
  fillStrokeRoundRect(ctx, kx - 28, ky - 36, 56, 60, 14, '#E2E8F0', 3);
  fillStrokePoly(
    ctx,
    [
      [kx, ky - 32],
      [kx - 16, ky - 14],
      [kx, ky + 12],
      [kx + 16, ky - 14],
    ],
    '#CBD5E1',
    2
  );
  // Shoulder pauldrons
  fillStrokeCircle(ctx, kx - 28, ky - 24, 14, '#94A3B8', 2.6);
  fillStrokeCircle(ctx, kx + 28, ky - 24, 14, '#94A3B8', 2.6);

  // Knight helmet + red feather plume
  fillStrokeEllipse(ctx, kx, ky - 82, 16, 12, -0.3, PALETTE.vermilion, 2.4);
  fillStrokeRoundRect(ctx, kx - 20, ky - 74, 40, 40, 14, '#E2E8F0', 2.8);
  // Visor slit
  fillStrokeRoundRect(ctx, kx - 14, ky - 58, 28, 7, 3, PALETTE.ink, 1.5);

  // DIFFERENCE 7: Silver Halberd Spear (Panel A) vs Bright Vermilion Electric Guitar (Panel B)
  if (!isDiff) {
    // Tall steel spear standing vertically on knight's left
    setupInk(ctx, 4.5, PALETTE.wood);
    ctx.beginPath();
    ctx.moveTo(kx - 42, ky + 64);
    ctx.lineTo(kx - 42, ky - 112);
    ctx.stroke();
    // Halberd axe blade & tip
    fillStrokePoly(
      ctx,
      [
        [kx - 42, ky - 128],
        [kx - 50, ky - 96],
        [kx - 34, ky - 96],
      ],
      '#E2E8F0',
      2.4
    );
    fillStrokePoly(
      ctx,
      [
        [kx - 42, ky - 98],
        [kx - 66, ky - 88],
        [kx - 62, ky - 64],
        [kx - 42, ky - 74],
      ],
      '#CBD5E1',
      2.4
    );
    // Armored gauntlet holding shaft
    fillStrokeCircle(ctx, kx - 40, ky - 8, 10, '#94A3B8', 2.4);
  } else {
    // Knight shredding a bright VERMILION & GOLD ELECTRIC GUITAR!
    ctx.save();
    ctx.translate(kx - 8, ky - 4);
    ctx.rotate(-0.48);
    // Guitar neck & headstock
    fillStrokeRect(ctx, -6, -78, 12, 68, PALETTE.woodLight, 2.4);
    fillStrokePoly(
      ctx,
      [
        [-8, -78],
        [8, -78],
        [12, -98],
        [-6, -94],
      ],
      PALETTE.vermilion,
      2.4
    );
    // Electric guitar body (rock star double cutaway)
    fillStrokePoly(
      ctx,
      [
        [-22, -16],
        [-10, -28],
        [10, -28],
        [24, -14],
        [28, 22],
        [0, 32],
        [-28, 20],
      ],
      PALETTE.vermilion,
      2.8
    );
    // White pickguard & gold pickups
    fillStrokeEllipse(ctx, 4, 4, 14, 18, 0.1, PALETTE.cream, 2);
    fillStrokeRect(ctx, -10, -6, 20, 5, PALETTE.marigold, 1.6);
    fillStrokeRect(ctx, -10, 6, 20, 5, PALETTE.marigold, 1.6);
    ctx.restore();
    // Gauntlets gripping guitar
    fillStrokeCircle(ctx, kx - 30, ky - 30, 9, '#94A3B8', 2.4);
    fillStrokeCircle(ctx, kx + 10, ky + 2, 9, '#94A3B8', 2.4);
  }
  ctx.restore();
}

function drawWalrusGuard(ctx, isDiff) {
  const wx = 468;
  const wy = 462;
  ctx.save();
  drawShadow(ctx, wx, wy + 52, 46, 13, 0.22);

  // Wooden guard stool
  fillStrokeRect(ctx, wx - 22, wy + 22, 10, 30, PALETTE.wood, 2.4);
  fillStrokeRect(ctx, wx + 12, wy + 22, 10, 30, PALETTE.wood, 2.4);
  fillStrokeRoundRect(ctx, wx - 32, wy + 12, 64, 12, 5, PALETTE.woodLight, 2.6);

  // Plump security walrus body in cobalt guard uniform
  fillStrokeEllipse(ctx, wx, wy - 4, 38, 36, 0, PALETTE.cobalt, 3);
  // Gold security badge star
  fillStrokeCircle(ctx, wx + 14, wy - 12, 7, PALETTE.marigold, 2);
  // Walrus head & huge droopy whiskers + ivory tusks
  fillStrokeCircle(ctx, wx, wy - 48, 26, '#8D7B74', 2.8);
  // Guard cap
  fillStrokeRoundRect(ctx, wx - 24, wy - 76, 48, 12, 5, '#253D63', 2.4);
  fillStrokeRect(ctx, wx - 26, wy - 67, 52, 6, PALETTE.ink, 2);
  // Tusks
  fillStrokePoly(
    ctx,
    [
      [wx - 14, wy - 36],
      [wx - 8, wy - 36],
      [wx - 11, wy - 16],
    ],
    PALETTE.cream,
    2.2
  );
  fillStrokePoly(
    ctx,
    [
      [wx + 8, wy - 36],
      [wx + 14, wy - 36],
      [wx + 11, wy - 16],
    ],
    PALETTE.cream,
    2.2
  );
  // Big puffy walrus mustache cheeks
  fillStrokeEllipse(ctx, wx - 11, wy - 39, 13, 9, 0.1, '#B3A19A', 2.2);
  fillStrokeEllipse(ctx, wx + 11, wy - 39, 13, 9, -0.1, '#B3A19A', 2.2);
  // Sleepy friendly eyes
  drawEye(ctx, wx - 10, wy - 54, 4.8, -1, 0);
  drawEye(ctx, wx + 10, wy - 54, 4.8, -1, 0);

  // DIFFERENCE 8: Wooden Clipboard (Panel A) vs Towering Triple-Scoop Rainbow Ice-Cream Cone (Panel B)
  const hx = wx - 42;
  const hy = wy - 10;
  if (!isDiff) {
    fillStrokeRoundRect(ctx, hx - 16, hy - 22, 34, 44, 5, PALETTE.wood, 2.6);
    fillStrokeRect(ctx, hx - 11, hy - 14, 24, 30, PALETTE.white, 1.8);
    fillStrokeRoundRect(ctx, hx - 7, hy - 26, 16, 8, 3, '#94A3B8', 2);
    setupInk(ctx, 1.8, '#64748B');
    for (let dy = -6; dy <= 10; dy += 7) {
      ctx.beginPath();
      ctx.moveTo(hx - 6, hy + dy);
      ctx.lineTo(hx + 8, hy + dy);
      ctx.stroke();
    }
  } else {
    // Waffle cone + 3 huge colorful ice cream scoops + cherry on top!
    fillStrokePoly(
      ctx,
      [
        [hx - 14, hy - 6],
        [hx + 14, hy - 6],
        [hx, hy + 28],
      ],
      '#E5A14B',
      2.6
    );
    fillStrokeCircle(ctx, hx, hy - 14, 15, PALETTE.mint, 2.4);
    fillStrokeCircle(ctx, hx - 2, hy - 32, 14, PALETTE.pink, 2.4);
    fillStrokeCircle(ctx, hx + 2, hy - 48, 13, PALETTE.marigold, 2.4);
    fillStrokeCircle(ctx, hx + 2, hy - 63, 5.5, PALETTE.vermilion, 2);
  }
  // Walrus flipper holding prop
  fillStrokeEllipse(ctx, hx + 16, hy + 4, 13, 9, -0.2, '#8D7B74', 2.4);
  ctx.restore();
}

export const SCENE_GRAND_GALLERY = {
  id: 'grand-gallery',
  number: 4,
  title: 'Sunny Grand Gallery',
  shortTitle: 'Gallery',
  tagline: 'Fine art, ancient fossils, and suspiciously modern antics.',
  accent: PALETTE.mint,
  diffs: [
    {
      id: 'skylight-biplane',
      x: 318,
      y: 58,
      r: 52,
      label: 'Skylight Biplane',
      quip: 'A vintage biplane just photobombed the museum skylight!',
    },
    {
      id: 'burger-painting',
      x: 80,
      y: 166,
      r: 50,
      label: 'Framed Cheeseburger',
      quip: 'Ah yes, the famous Renaissance Double Cheeseburger!',
    },
    {
      id: 'bubblegum-bust',
      x: 124,
      y: 326,
      r: 46,
      label: 'Bubblegum Bust',
      quip: 'Classical marble statue, thoroughly modern bubblegum!',
    },
    {
      id: 'trex-shades',
      x: 318,
      y: 214,
      r: 52,
      label: 'Glam T-Rex',
      quip: 'This 66-million-year-old T-Rex is dressed for a rock concert!',
    },
    {
      id: 'hatching-egg',
      x: 290,
      y: 444,
      r: 48,
      label: 'Hatching Dino Egg',
      quip: 'Special announcement: the museum exhibit just hatched!',
    },
    {
      id: 'daisy-boot',
      x: 424,
      y: 274,
      r: 44,
      label: 'Daisy Rain Boot',
      quip: 'Ancient Greek pottery replaced by a sunny garden boot!',
    },
    {
      id: 'knight-guitar',
      x: 524,
      y: 244,
      r: 52,
      label: 'Rockstar Knight',
      quip: 'Sir Lancelot swapped his halberd for a fiery electric guitar!',
    },
    {
      id: 'walrus-icecream',
      x: 426,
      y: 444,
      r: 48,
      label: 'Guard Ice Cream',
      quip: 'Security Walrus traded his clipboard for a triple-scoop cone!',
    },
  ],
  draw(ctx, isDiff) {
    drawGalleryBackground(ctx, isDiff);
    drawMasterpieceFrame(ctx, isDiff);
    drawVaseColumn(ctx, isDiff);
    drawKnightArmor(ctx, isDiff);
    drawTRexExhibit(ctx, isDiff);
    drawMarbleBust(ctx, isDiff);
    drawWalrusGuard(ctx, isDiff);
    applyPaperGrain(ctx);
  },
};
