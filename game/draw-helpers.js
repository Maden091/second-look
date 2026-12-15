// Procedural ink-and-gouache drawing helpers for Second Look v3
// Logical scene space is 600x540 per panel.

export const SCENE_W = 600;
export const SCENE_H = 540;

export const PALETTE = {
  ink: '#1D1A2B',
  paper: '#FBF5E6',
  cream: '#FFF8E8',
  warmGray: '#E8DFCC',
  vermilion: '#E64B3C',
  coral: '#F26B5B',
  marigold: '#F4B942',
  butter: '#FCE38A',
  cobalt: '#3778C2',
  sky: '#8AD0F0',
  mint: '#41A883',
  sage: '#A8DEC2',
  plum: '#7D3C6B',
  berry: '#B64B7B',
  tangerine: '#F38137',
  cocoa: '#6E4735',
  wood: '#B87846',
  woodLight: '#D89E68',
  slate: '#475569',
  pink: '#F59BB5',
  teal: '#22999E',
  white: '#FFFFFF',
};

let cachedGrainPattern = null;

export function getPaperGrain(ctx) {
  if (cachedGrainPattern) return cachedGrainPattern;
  if (typeof document === 'undefined') return null;
  const tile = document.createElement('canvas');
  tile.width = 96;
  tile.height = 96;
  const g = tile.getContext('2d');
  if (!g) return null;
  // Deterministic PRNG for warm subtle print paper texture
  let seed = 13379;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 420; i++) {
    const x = Math.floor(rand() * 96);
    const y = Math.floor(rand() * 96);
    const warm = rand() > 0.5;
    g.fillStyle = warm ? 'rgba(138, 102, 66, 0.045)' : 'rgba(29, 26, 43, 0.03)';
    g.fillRect(x, y, 2, 2);
  }
  cachedGrainPattern = ctx.createPattern(tile, 'repeat');
  return cachedGrainPattern;
}

export function applyPaperGrain(ctx, w = SCENE_W, h = SCENE_H) {
  const pat = getPaperGrain(ctx);
  if (!pat) return;
  ctx.save();
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

export function setupInk(ctx, lineWidth = 2.8, color = PALETTE.ink) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

export function drawShadow(ctx, x, y, rx, ry, alpha = 0.16) {
  ctx.save();
  ctx.fillStyle = `rgba(29, 26, 43, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function fillStrokeRect(ctx, x, y, w, h, fill, lw = 2.8, stroke = PALETTE.ink) {
  ctx.save();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  }
  if (lw > 0) {
    setupInk(ctx, lw, stroke);
    ctx.strokeRect(x, y, w, h);
  }
  ctx.restore();
}

export function roundRectPath(ctx, x, y, w, h, r = 10) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function fillStrokeRoundRect(ctx, x, y, w, h, r, fill, lw = 2.8, stroke = PALETTE.ink) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (lw > 0) {
    setupInk(ctx, lw, stroke);
    ctx.stroke();
  }
  ctx.restore();
}

export function fillStrokeCircle(ctx, x, y, r, fill, lw = 2.8, stroke = PALETTE.ink) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (lw > 0) {
    setupInk(ctx, lw, stroke);
    ctx.stroke();
  }
  ctx.restore();
}

export function fillStrokeEllipse(ctx, x, y, rx, ry, rot, fill, lw = 2.8, stroke = PALETTE.ink) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (lw > 0) {
    setupInk(ctx, lw, stroke);
    ctx.stroke();
  }
  ctx.restore();
}

export function fillStrokePoly(ctx, pts, fill, lw = 2.8, stroke = PALETTE.ink) {
  if (!pts.length) return;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (lw > 0) {
    setupInk(ctx, lw, stroke);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawGloss(ctx, x, y, r, startAngle = -2.4, endAngle = -1.5, lw = 3) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, r, startAngle, endAngle);
  ctx.stroke();
  ctx.restore();
}

export function drawEye(ctx, x, y, r = 6, lookX = 0, lookY = 0, irisColor = null) {
  fillStrokeCircle(ctx, x, y, r, PALETTE.white, 2.2);
  if (irisColor) {
    ctx.fillStyle = irisColor;
    ctx.beginPath();
    ctx.arc(x + lookX, y + lookY, r * 0.62, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(x + lookX, y + lookY, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.white;
  ctx.beginPath();
  ctx.arc(x + lookX - r * 0.18, y + lookY - r * 0.18, Math.max(1.5, r * 0.2), 0, Math.PI * 2);
  ctx.fill();
}

export function drawSparkle(ctx, x, y, size, color = PALETTE.marigold) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? size : size * 0.34;
    const px = Math.cos(angle) * rad;
    const py = Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  setupInk(ctx, 1.8);
  ctx.stroke();
  ctx.restore();
}

export function drawCloud(ctx, x, y, scale = 1, fill = PALETTE.white) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(-18, 4, 13, 0, Math.PI * 2);
  ctx.arc(0, -4, 17, 0, Math.PI * 2);
  ctx.arc(19, 3, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-18, 4, 37, 13);
  setupInk(ctx, 2.2);
  ctx.beginPath();
  ctx.arc(-18, 4, 13, Math.PI * 0.5, Math.PI * 1.65);
  ctx.arc(0, -4, 17, Math.PI * 1.15, Math.PI * 1.88);
  ctx.arc(19, 3, 13, Math.PI * 1.4, Math.PI * 0.5);
  ctx.lineTo(-18, 17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawHandDrawnRing(ctx, x, y, r, progress = 1, color = PALETTE.vermilion) {
  ctx.save();
  const clamped = Math.max(0.05, Math.min(1, progress));
  const steps = 42;
  const maxStep = Math.floor(steps * clamped);

  // Subtle white halo underneath for guaranteed contrast on any art color
  const drawLoop = (strokeColor, width, radiusBias) => {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i <= maxStep; i++) {
      const t = i / steps;
      const angle = -Math.PI * 0.65 + t * Math.PI * 2.12;
      const wobble = Math.sin(angle * 3 + 0.7) * 2.2 + Math.cos(angle * 2) * 1.4;
      const rad = r + radiusBias + wobble;
      const px = x + Math.cos(angle) * rad;
      const py = y + Math.sin(angle) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  };

  drawLoop('rgba(255, 250, 238, 0.92)', 9.5, 0);
  drawLoop(color, 5, 0);

  if (clamped > 0.85) {
    drawSparkle(ctx, x + r * 0.76, y - r * 0.72, 9, PALETTE.marigold);
  }
  ctx.restore();
}

export function drawHintBeacon(ctx, x, y, r, pulsePhase = 0) {
  const pulse = Math.sin(pulsePhase * 5.2) * 0.5 + 0.5;
  ctx.save();
  // Outer pulsing warm marigold ring
  ctx.strokeStyle = 'rgba(255, 248, 232, 0.92)';
  ctx.lineWidth = 10;
  ctx.setLineDash([12, 8]);
  ctx.lineDashOffset = -pulsePhase * 28;
  ctx.beginPath();
  ctx.arc(x, y, r + 6 + pulse * 5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.marigold;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.arc(x, y, r + 6 + pulse * 5, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle translucent glow fill
  ctx.setLineDash([]);
  ctx.fillStyle = `rgba(244, 185, 66, ${0.14 + pulse * 0.1})`;
  ctx.beginPath();
  ctx.arc(x, y, r + 2, 0, Math.PI * 2);
  ctx.fill();

  drawSparkle(ctx, x - r * 0.75, y - r * 0.75, 10 + pulse * 3, PALETTE.marigold);
  drawSparkle(ctx, x + r * 0.8, y + r * 0.65, 8 + pulse * 2, PALETTE.butter);
  ctx.restore();
}

export function drawMissCross(ctx, x, y, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 13);
  ctx.lineTo(x + 13, y + 13);
  ctx.moveTo(x + 13, y - 13);
  ctx.lineTo(x - 13, y + 13);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.vermilion;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 13);
  ctx.lineTo(x + 13, y + 13);
  ctx.moveTo(x + 13, y - 13);
  ctx.lineTo(x - 13, y + 13);
  ctx.stroke();
  ctx.restore();
}
