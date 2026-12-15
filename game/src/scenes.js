// Second Look — the four pictures, drawn in code.
//
// Each scene is a function that paints the same 580x500 picture twice:
// once as the original (alt = false) and once as the copy (alt = true).
// The copy differs in exactly the places listed in `diffs`, and the
// drawing code branches on `alt` at those places and nowhere else, so
// what the player must find is defined by the data, not by accident.
// Coordinates are in panel space; the engine translates per panel.

export const PANEL_W = 580;
export const PANEL_H = 500;

const INK = '#26324a';
const CREAM = '#f6ecd8';
const PAPER = '#efe3c8';
const CORAL = '#d95d39';
const PENCIL = '#c0392b';
const MUSTARD = '#e9b44c';
const TEAL = '#2e7d74';
const SAGE = '#7d9b6a';
const SKY = '#c7ded8';

// --- small painting helpers -------------------------------------------

function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
function circ(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
function ell(g, x, y, rx, ry, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); }
function ring(g, x, y, r, c, w) { g.strokeStyle = c; g.lineWidth = w || 3; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); }
function line(g, x1, y1, x2, y2, c, w) {
  g.strokeStyle = c; g.lineWidth = w || 3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
}
function poly(g, pts, c) {
  g.fillStyle = c; g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath(); g.fill();
}
function rrect(g, x, y, w, h, r, c) {
  g.fillStyle = c; g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
  g.closePath(); g.fill();
}
function text(g, s, x, y, size, c, align, font) {
  g.fillStyle = c;
  g.font = (font || '600') + ' ' + size + 'px Georgia, "Times New Roman", serif';
  g.textAlign = align || 'center'; g.textBaseline = 'middle';
  g.fillText(s, x, y);
}
// Deterministic speckle so both panels share the same paper grain.
function grain(g, seed, n, c, alpha) {
  let s = seed;
  g.fillStyle = c; g.globalAlpha = alpha;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const x = s % PANEL_W;
    s = (s * 16807) % 2147483647;
    const y = s % PANEL_H;
    g.fillRect(x, y, 2, 2);
  }
  g.globalAlpha = 1;
}
function cloud(g, x, y, s, c) {
  ell(g, x, y, 34 * s, 15 * s, c);
  ell(g, x - 24 * s, y + 5 * s, 24 * s, 12 * s, c);
  ell(g, x + 26 * s, y + 5 * s, 26 * s, 12 * s, c);
  ell(g, x + 2 * s, y - 9 * s, 24 * s, 14 * s, c);
}
function bird(g, x, y, s, c) {
  g.strokeStyle = c; g.lineWidth = 2.6; g.lineCap = 'round';
  g.beginPath(); g.arc(x - 8 * s, y, 8 * s, Math.PI * 1.15, Math.PI * 1.95); g.stroke();
  g.beginPath(); g.arc(x + 8 * s, y, 8 * s, Math.PI * 1.05, Math.PI * 1.85); g.stroke();
}
function clockFace(g, x, y, r, hourAngle, minAngle) {
  circ(g, x, y, r, CREAM); ring(g, x, y, r, INK, 3.5);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(g, x + Math.sin(a) * (r - 5), y - Math.cos(a) * (r - 5),
         x + Math.sin(a) * (r - 2), y - Math.cos(a) * (r - 2), INK, 1.6);
  }
  line(g, x, y, x + Math.sin(hourAngle) * r * 0.52, y - Math.cos(hourAngle) * r * 0.52, INK, 3.4);
  line(g, x, y, x + Math.sin(minAngle) * r * 0.78, y - Math.cos(minAngle) * r * 0.78, PENCIL, 2.4);
  circ(g, x, y, 2.6, INK);
}
function catSitting(g, x, y, s, body, bell) {
  // tail curled around the side
  g.strokeStyle = body; g.lineWidth = 7 * s; g.lineCap = 'round';
  g.beginPath(); g.arc(x + 20 * s, y + 8 * s, 17 * s, -0.4, 1.9); g.stroke();
  ell(g, x, y, 19 * s, 24 * s, body);                 // body
  circ(g, x, y - 30 * s, 15 * s, body);               // head
  poly(g, [[x - 13 * s, y - 40 * s], [x - 11 * s, y - 54 * s], [x - 2 * s, y - 43 * s]], body);
  poly(g, [[x + 13 * s, y - 40 * s], [x + 11 * s, y - 54 * s], [x + 2 * s, y - 43 * s]], body);
  circ(g, x - 5.5 * s, y - 31 * s, 1.9 * s, INK);     // eyes
  circ(g, x + 5.5 * s, y - 31 * s, 1.9 * s, INK);
  line(g, x - 3 * s, y - 24 * s, x + 3 * s, y - 24 * s, INK, 1.6);
  rect(g, x - 11 * s, y - 19 * s, 22 * s, 5 * s, PENCIL); // collar
  if (bell) circ(g, x, y - 11 * s, 4.4 * s, MUSTARD);
  ell(g, x - 11 * s, y + 22 * s, 8 * s, 4.5 * s, body);   // paws
  ell(g, x + 11 * s, y + 22 * s, 8 * s, 4.5 * s, body);
}
function jar(g, x, y, w, h, glass, lid, fill) {
  rrect(g, x - w / 2, y - h, w, h, 5, glass);
  if (fill) rrect(g, x - w / 2 + 3, y - h * 0.62, w - 6, h * 0.62 - 3, 4, fill);
  rect(g, x - w / 2 - 2, y - h - 7, w + 4, 8, lid);
  rect(g, x - w / 2 + 4, y - h + 6, 4, h - 14, 'rgba(255,255,255,0.35)');
}
function flowerPot(g, x, y, s, bloom) {
  poly(g, [[x - 20 * s, y], [x + 20 * s, y], [x + 14 * s, y + 30 * s], [x - 14 * s, y + 30 * s]], CORAL);
  rect(g, x - 22 * s, y - 7 * s, 44 * s, 9 * s, '#b84a2c');
  for (let i = -2; i <= 2; i++) {
    line(g, x, y - 6 * s, x + i * 11 * s, y - 30 * s - (2 - Math.abs(i)) * 6 * s, SAGE, 3);
    circ(g, x + i * 11 * s, y - 34 * s - (2 - Math.abs(i)) * 6 * s, 7 * s, bloom);
    circ(g, x + i * 11 * s, y - 34 * s - (2 - Math.abs(i)) * 6 * s, 2.6 * s, MUSTARD);
  }
  ell(g, x - 13 * s, y - 18 * s, 8 * s, 4 * s, SAGE);
  ell(g, x + 13 * s, y - 16 * s, 8 * s, 4 * s, SAGE);
}

// --- Scene 1: the kiosk at opening time -------------------------------

function drawKiosk(g, alt, t) {
  rect(g, 0, 0, PANEL_W, 336, SKY);
  rect(g, 0, 336, PANEL_W, PANEL_H - 336, '#d8bf96');
  // sun, with a cloud drifting over it in the copy
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    line(g, 492 + Math.cos(a) * 42, 72 + Math.sin(a) * 42,
         492 + Math.cos(a) * 54, 72 + Math.sin(a) * 54, MUSTARD, 5);
  }
  circ(g, 492, 72, 34, MUSTARD);
  circ(g, 492, 72, 34, 'rgba(233,180,76,0.25)');
  if (alt) cloud(g, 478, 84, 1.05, '#f3ead6');
  cloud(g, 108, 64, 1, '#f3ead6');
  cloud(g, 296, 44, 0.8, '#f3ead6');
  // three birds; the middle one is gone in the copy
  bird(g, 176, 112, 1, INK);
  if (!alt) bird(g, 222, 92, 0.9, INK);
  bird(g, 266, 118, 1.05, INK);

  // left building: the kiosk
  rect(g, 36, 150, 264, 252, '#ecd9ae');
  poly(g, [[26, 152], [168, 104], [310, 152]], CORAL);
  rect(g, 26, 148, 284, 9, '#b84a2c');
  rrect(g, 86, 162, 164, 34, 4, INK);
  text(g, 'KIOSK', 168, 180, 24, CREAM, 'center', '700');
  circ(g, 100, 179, 3, MUSTARD); circ(g, 236, 179, 3, MUSTARD);
  // striped awning; one stripe loses its colour in the copy
  for (let i = 0; i < 8; i++) {
    const x = 52 + i * 29;
    const c = i % 2 === 0 ? CORAL : CREAM;
    poly(g, [[x, 206], [x + 29, 206], [x + 25, 240], [x + 4, 240]],
         alt && i === 5 ? CREAM : c);
    ell(g, x + 14.5, 240, 12.5, 6, alt && i === 5 ? CREAM : c);
  }
  rect(g, 48, 202, 240, 6, INK);
  // shop window with shelves of jars; one jar missing in the copy
  rect(g, 60, 252, 140, 118, INK);
  rect(g, 66, 258, 128, 106, '#f8efdb');
  rect(g, 66, 306, 128, 5, '#a9805a');
  jar(g, 88, 306, 24, 34, '#cfe0da', TEAL, CORAL);
  if (!alt) jar(g, 124, 306, 24, 40, '#cfe0da', PENCIL, MUSTARD);
  jar(g, 160, 306, 24, 30, '#cfe0da', INK, SAGE);
  jar(g, 96, 362, 26, 36, '#cfe0da', MUSTARD, TEAL);
  jar(g, 138, 362, 26, 42, '#cfe0da', CORAL, '#8a5a3b');
  jar(g, 176, 362, 22, 30, '#cfe0da', TEAL, CORAL);
  line(g, 76, 360, 118, 262, 'rgba(255,255,255,0.4)', 7);
  // door with a round window
  rect(g, 216, 252, 62, 150, TEAL);
  rect(g, 216, 252, 62, 150, 'rgba(0,0,0,0)');
  ring(g, 247, 292, 17, CREAM, 4);
  circ(g, 247, 292, 14, '#f8efdb');
  circ(g, 268, 338, 4.5, MUSTARD);
  rect(g, 224, 360, 46, 34, 'rgba(0,0,0,0.14)');
  // wall clock; it tells a different time in the copy
  clockFace(g, 262, 176, 19, alt ? 4.6 : 2.1, alt ? 0.4 : 5.5);
  // crates by the door
  rect(g, 286, 368, 34, 34, '#b08954'); rect(g, 286, 368, 34, 7, '#8a6a3e');
  line(g, 286, 368, 320, 402, '#8a6a3e', 3); line(g, 320, 368, 286, 402, '#8a6a3e', 3);
  circ(g, 296, 362, 8, CORAL); circ(g, 311, 362, 8, MUSTARD); circ(g, 303, 352, 8, SAGE);

  // right building
  rect(g, 368, 176, 176, 226, '#dfc9a4');
  poly(g, [[358, 178], [456, 140], [554, 178]], '#8a5a3b');
  rect(g, 358, 174, 196, 8, '#6f4527');
  const win = (x, y, lit, curtain) => {
    rect(g, x, y, 52, 64, INK);
    rect(g, x + 4, y + 4, 44, 56, lit ? MUSTARD : '#9fc4c9');
    if (curtain) { poly(g, [[x + 4, y + 4], [x + 24, y + 4], [x + 14, y + 34], [x + 4, y + 40]], CREAM); }
    line(g, x + 26, y + 4, x + 26, y + 60, INK, 3);
    rect(g, x - 3, y + 64, 58, 6, '#b08954');
  };
  win(388, 196, false, true);
  win(472, 196, alt, false);          // top-right window lights up in the copy
  win(388, 292, false, false);
  rect(g, 472, 292, 52, 110, '#7a4a2e');           // its door
  circ(g, 514, 350, 4, MUSTARD);
  // poster on the wall between the buildings
  rect(g, 326, 300, 40, 56, CREAM);
  circ(g, 346, 322, 12, CORAL);
  rect(g, 332, 340, 28, 4, INK); rect(g, 336, 348, 20, 4, INK);

  // tree in front of the poster wall
  rect(g, 338, 300, 11, 96, '#7a4a2e');
  circ(g, 343, 252, 52, SAGE); circ(g, 306, 282, 36, '#6d8a58');
  circ(g, 382, 280, 38, '#6d8a58'); circ(g, 343, 226, 38, '#8cab74');
  circ(g, 318, 238, 6, PENCIL); circ(g, 362, 262, 6, PENCIL);
  circ(g, 336, 286, 6, PENCIL); circ(g, 382, 232, 6, PENCIL);

  // cobbles
  g.strokeStyle = 'rgba(122,90,59,0.35)'; g.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = 418 + row * 22;
    for (let x = (row % 2) * 26; x < PANEL_W; x += 52) {
      g.beginPath(); g.arc(x + 26, y, 25, 0.15, Math.PI - 0.15); g.stroke();
    }
  }
  rect(g, 0, 398, PANEL_W, 6, 'rgba(122,90,59,0.45)');

  // bench with the kiosk cat; its bell is missing in the copy
  rect(g, 104, 402, 176, 10, '#8a5a3b');
  rect(g, 104, 380, 176, 9, '#a06a42');
  rect(g, 104, 362, 176, 9, '#a06a42');
  rect(g, 112, 356, 9, 84, INK); rect(g, 263, 356, 9, 84, INK);
  rect(g, 112, 412, 9, 30, INK); rect(g, 263, 412, 9, 30, INK);
  catSitting(g, 196, 376, 1.05, '#3c4a63', !alt);
  // a folded newspaper left on the bench
  poly(g, [[122, 400], [158, 396], [160, 402], [124, 406]], CREAM);
  line(g, 128, 400, 154, 397, INK, 1.6);

  flowerPot(g, 62, 448, 1, CORAL);
  flowerPot(g, 508, 448, 1, '#c96f9b');
  // two pigeons pecking; only one in the copy
  const pigeon = (x, y, flip) => {
    ell(g, x, y, 15, 10, '#8d99ae');
    circ(g, x + 13 * flip, y - 8, 6.5, '#5b6b82');
    poly(g, [[x - 13 * flip, y - 2], [x - 26 * flip, y - 8], [x - 24 * flip, y + 3]], '#5b6b82');
    circ(g, x + 15 * flip, y - 9, 1.6, INK);
    line(g, x - 3, y + 9, x - 3, y + 15, CORAL, 2);
    line(g, x + 4, y + 9, x + 4, y + 15, CORAL, 2);
  };
  pigeon(392, 452, 1);
  if (!alt) pigeon(440, 464, -1);
  grain(g, 12345, 260, INK, 0.05);
}

// --- Scene 2: the pantry shelf ----------------------------------------

function drawPantry(g, alt, t) {
  rect(g, 0, 0, PANEL_W, 420, '#e7d7b4');
  rect(g, 0, 420, PANEL_W, 80, '#a9805a');
  for (let x = 0; x < PANEL_W; x += 72) line(g, x, 420, x - 18, 500, 'rgba(90,60,35,0.4)', 2.5);
  rect(g, 0, 414, PANEL_W, 8, '#8a6a3e');
  // faint wallpaper stripes
  for (let x = 18; x < PANEL_W; x += 44) rect(g, x, 0, 12, 414, 'rgba(255,255,255,0.13)');

  // window with a hill outside; the sill plant blooms in the copy
  rect(g, 44, 52, 152, 176, INK);
  g.save();
  g.beginPath(); g.rect(52, 60, 136, 160); g.clip();
  rect(g, 52, 60, 136, 160, SKY);
  circ(g, 152, 96, 17, MUSTARD);
  ell(g, 84, 224, 78, 34, SAGE); ell(g, 172, 230, 66, 30, '#6d8a58');
  bird(g, 92, 96, 0.8, INK);
  g.restore();
  line(g, 120, 60, 120, 220, INK, 5); line(g, 52, 140, 188, 140, INK, 5);
  rect(g, 36, 228, 168, 10, '#8a5a3b');
  // sill plant
  poly(g, [[104, 228], [136, 228], [131, 204], [109, 204]], TEAL);
  for (let i = -2; i <= 2; i++) {
    line(g, 120, 206, 120 + i * 12, 178 - (2 - Math.abs(i)) * 7, SAGE, 3.4);
    ell(g, 120 + i * 13, 174 - (2 - Math.abs(i)) * 7, 9, 5, '#6d8a58');
  }
  if (alt) { circ(g, 120, 158, 8, CORAL); circ(g, 120, 158, 3, MUSTARD); }
  // hanging herbs beside the window
  line(g, 222, 40, 222, 84, INK, 2.5);
  for (let i = 0; i < 5; i++) ell(g, 222 + (i % 2 ? 9 : -9), 92 + i * 13, 10, 5, SAGE);
  rect(g, 212, 78, 20, 9, CORAL);

  // framed picture: a sun over fields
  rect(g, 206, 196, 86, 66, '#7a4a2e');
  rect(g, 212, 202, 74, 54, '#f3e3bd');
  circ(g, 236, 222, 11, MUSTARD);
  ell(g, 240, 262, 52, 16, SAGE); ell(g, 282, 264, 40, 14, '#6d8a58');
  bird(g, 264, 216, 0.6, INK);

  // rail of hanging pans; one pan is missing in the copy
  rect(g, 316, 44, 238, 6, INK);
  const pan = (x, r, c) => {
    line(g, x, 50, x, 66, INK, 3);
    circ(g, x, 66 + r, r, c); circ(g, x, 66 + r, r - 7, 'rgba(0,0,0,0.18)');
    circ(g, x - r * 0.3, 66 + r * 0.7, r * 0.22, 'rgba(255,255,255,0.35)');
  };
  pan(352, 24, '#5b6b82');
  pan(420, 19, CORAL);
  if (!alt) pan(482, 26, '#3c4a63');
  pan(534, 16, MUSTARD);

  // three shelves of stores
  const shelf = (y) => {
    rect(g, 308, y, 252, 9, '#8a5a3b');
    poly(g, [[322, y + 9], [338, y + 9], [322, y + 26]], '#6f4527');
    poly(g, [[532, y + 9], [548, y + 9], [548, y + 26]], '#6f4527');
  };
  // top shelf: jars, one lid changes colour in the copy
  jar(g, 340, 168, 30, 46, '#d8e4dc', TEAL, CORAL);
  jar(g, 388, 168, 30, 54, '#d8e4dc', alt ? CORAL : INK, MUSTARD);
  jar(g, 436, 168, 30, 42, '#d8e4dc', PENCIL, SAGE);
  jar(g, 484, 168, 30, 50, '#d8e4dc', MUSTARD, '#8a5a3b');
  jar(g, 530, 168, 26, 38, '#d8e4dc', TEAL, CORAL);
  shelf(168);
  // middle shelf: bottles, one loses its label in the copy
  const bottle = (x, y, h, c, label) => {
    rrect(g, x - 13, y - h, 26, h, 6, c);
    rect(g, x - 5, y - h - 16, 10, 18, c);
    rect(g, x - 6, y - h - 21, 12, 7, '#8a5a3b');
    if (label) rect(g, x - 13, y - h * 0.58, 26, 16, CREAM);
    rect(g, x - 9, y - h + 8, 4, h - 20, 'rgba(255,255,255,0.3)');
  };
  bottle(342, 262, 58, TEAL, true);
  bottle(388, 262, 68, '#5b7a4e', true);
  bottle(434, 262, 54, '#8a5a3b', !alt);
  bottle(480, 262, 64, '#37505e', true);
  bottle(526, 262, 50, CORAL, true);
  shelf(262);
  // bottom shelf: upright plates, one loses its stripe in the copy
  const plate = (x, y, stripe) => {
    circ(g, x, y, 27, CREAM); ring(g, x, y, 27, '#c9b48a', 2.5);
    if (stripe) ring(g, x, y, 19, TEAL, 4);
    circ(g, x, y, 4, '#c9b48a');
  };
  plate(348, 328, true);
  plate(412, 328, !alt);
  plate(476, 328, true);
  jar(g, 536, 356, 26, 34, '#d8e4dc', CORAL, MUSTARD);
  shelf(356);

  // rug under the table
  ell(g, 272, 462, 196, 30, '#b8543f');
  ell(g, 272, 462, 168, 23, '#c96a4e');
  ell(g, 272, 462, 132, 16, '#b8543f');

  // table with breakfast things
  rect(g, 118, 372, 330, 14, '#8a5a3b');
  rect(g, 132, 386, 14, 72, '#6f4527'); rect(g, 420, 386, 14, 72, '#6f4527');
  rect(g, 118, 372, 330, 4, '#a9805a');
  // fruit bowl; an apple becomes a pear in the copy
  ell(g, 188, 366, 46, 13, TEAL);
  poly(g, [[142, 366], [234, 366], [214, 384], [162, 384]], '#25665e');
  circ(g, 164, 352, 14, PENCIL); circ(g, 188, 344, 15, CORAL);
  if (alt) {
    ell(g, 212, 350, 11, 15, '#a8b95c');
    line(g, 212, 336, 216, 328, '#7a4a2e', 3);
  } else {
    circ(g, 212, 352, 14, '#c93a2e');
    line(g, 212, 339, 216, 331, '#7a4a2e', 3);
    ell(g, 222, 334, 7, 4, SAGE);
  }
  line(g, 188, 330, 192, 322, '#7a4a2e', 3); ell(g, 198, 325, 7, 4, SAGE);
  // teapot; its steam is gone in the copy
  if (!alt) {
    g.strokeStyle = 'rgba(90,110,130,0.55)'; g.lineWidth = 3.4; g.lineCap = 'round';
    for (const dx of [-8, 6]) {
      g.beginPath();
      g.moveTo(316 + dx, 300);
      g.bezierCurveTo(308 + dx, 286, 324 + dx, 278, 316 + dx, 262);
      g.stroke();
    }
  }
  ell(g, 316, 340, 38, 30, CORAL);
  poly(g, [[282, 332], [256, 318], [262, 306], [288, 322]], '#b84a2c'); // spout
  g.strokeStyle = '#b84a2c'; g.lineWidth = 7;
  g.beginPath(); g.arc(356, 338, 17, -1.2, 1.2); g.stroke();          // handle
  ell(g, 316, 314, 17, 7, '#b84a2c'); circ(g, 316, 306, 6, INK);      // lid
  ell(g, 300, 330, 10, 16, 'rgba(255,255,255,0.25)');
  // two cups; the right one's handle flips side in the copy
  const cup = (x, handleSide) => {
    poly(g, [[x - 17, 348], [x + 17, 348], [x + 13, 372], [x - 13, 372]], CREAM);
    rect(g, x - 17, 348, 34, 5, TEAL);
    g.strokeStyle = CREAM; g.lineWidth = 5;
    g.beginPath(); g.arc(x + 19 * handleSide, 359, 8, handleSide > 0 ? -1.3 : Math.PI - 1.3, handleSide > 0 ? 1.3 : Math.PI + 1.3); g.stroke();
    ell(g, x, 376, 22, 4, '#c9b48a');
  };
  cup(250, 1);
  cup(408, alt ? -1 : 1);
  // bread board and loaf
  ell(g, 92, 378, 40, 9, '#b08954');
  ell(g, 92, 364, 34, 17, '#d9a05b');
  line(g, 74, 354, 82, 362, '#b87f3e', 3); line(g, 92, 350, 100, 358, '#b87f3e', 3);
  line(g, 110, 354, 118, 362, '#b87f3e', 3);
  // the pantry cat, asleep by the table leg
  ell(g, 492, 452, 40, 17, '#3c4a63');
  circ(g, 528, 444, 15, '#3c4a63');
  poly(g, [[518, 434], [520, 420], [529, 430]], '#3c4a63');
  poly(g, [[532, 432], [538, 420], [541, 434]], '#3c4a63');
  line(g, 522, 446, 530, 446, CREAM, 2);
  g.strokeStyle = '#3c4a63'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.arc(462, 452, 16, 0.4, 2.6); g.stroke();
  text(g, 'z', 548, 420, 17, INK, 'center', 'italic 600');
  grain(g, 6789, 240, INK, 0.05);
}

// --- Scene 3: the last train platform ---------------------------------

function drawPlatform(g, alt, t) {
  rect(g, 0, 0, PANEL_W, 500, '#1d2a44');
  // stars, same field in both panels
  let s = 4242;
  for (let i = 0; i < 90; i++) {
    s = (s * 16807) % 2147483647; const x = s % PANEL_W;
    s = (s * 16807) % 2147483647; const y = s % 210;
    circ(g, x, y, (i % 5 === 0 ? 2 : 1.2), 'rgba(246,236,216,0.8)');
  }
  // moon: crescent in the original, full in the copy
  circ(g, 502, 68, 27, '#f3e3bd');
  if (!alt) circ(g, 517, 59, 23, '#1d2a44');
  else { circ(g, 492, 60, 5, '#ddc491'); circ(g, 510, 78, 4, '#ddc491'); circ(g, 498, 84, 3, '#ddc491'); }
  cloud(g, 150, 52, 0.9, 'rgba(60,78,110,0.85)');
  cloud(g, 352, 88, 0.7, 'rgba(60,78,110,0.7)');

  // station building, left
  rect(g, 28, 168, 178, 218, '#33415e');
  poly(g, [[18, 170], [117, 118], [216, 170]], '#26324a');
  rect(g, 18, 166, 198, 8, '#1a2438');
  rect(g, 52, 204, 56, 72, INK);
  rect(g, 57, 209, 46, 62, MUSTARD);
  line(g, 80, 209, 80, 271, INK, 4);
  ell(g, 80, 262, 16, 9, 'rgba(38,50,74,0.55)');      // someone waiting inside
  circ(g, 80, 244, 9, 'rgba(38,50,74,0.75)');
  rect(g, 132, 204, 52, 182, '#26324a');               // door
  rect(g, 140, 214, 36, 54, '#9fc4c9');
  circ(g, 176, 300, 4, MUSTARD);
  // canopy over the platform
  poly(g, [[28, 196], [300, 196], [282, 214], [28, 214]], '#26324a');
  rect(g, 28, 212, 254, 5, CORAL);
  line(g, 282, 214, 282, 386, INK, 6);
  // hanging sign; its arrow points the other way in the copy
  line(g, 96, 214, 96, 232, INK, 3); line(g, 196, 214, 196, 232, INK, 3);
  rrect(g, 62, 232, 168, 38, 5, CREAM);
  text(g, 'PLATFORM 2', 132, 252, 19, INK, 'center', '700');
  const ax = 206, dir = alt ? -1 : 1;
  line(g, ax - 12 * dir, 251, ax + 12 * dir, 251, PENCIL, 4);
  poly(g, [[ax + 18 * dir, 251], [ax + 6 * dir, 243], [ax + 6 * dir, 259]], PENCIL);
  // hanging lamp; it is dark in the copy
  line(g, 250, 214, 250, 238, INK, 3);
  poly(g, [[232, 252], [268, 252], [258, 236], [242, 236]], TEAL);
  if (!alt) {
    circ(g, 250, 262, 20, 'rgba(233,180,76,0.28)');
    circ(g, 250, 258, 9, MUSTARD);
  } else {
    circ(g, 250, 258, 9, '#5b6b82');
  }
  // wall clock under the canopy
  clockFace(g, 58, 312, 17, 5.9, 3.4);

  // the train, right
  rect(g, 312, 196, 256, 158, '#2e5e63');
  rect(g, 312, 196, 256, 16, '#1f4449');
  rect(g, 312, 300, 256, 12, CORAL);
  rect(g, 312, 340, 256, 14, '#1a2438');
  // cab window at the front
  rect(g, 322, 224, 44, 52, INK);
  rect(g, 327, 229, 34, 42, '#cfe3e0');
  circ(g, 344, 256, 10, '#33415e'); ell(g, 344, 274, 14, 8, '#33415e');
  poly(g, [[334, 246], [354, 246], [350, 238], [338, 238]], INK); // driver's cap
  // carriage windows with passengers
  const carriageWin = (x, lit, passenger, hat) => {
    rect(g, x, 224, 52, 56, INK);
    rect(g, x + 4, 228, 44, 48, lit ? '#f3d894' : '#33415e');
    if (passenger && lit) {
      circ(g, x + 26, 254, 11, '#33415e');
      ell(g, x + 26, 276, 16, 9, '#33415e');
      if (hat) {
        rect(g, x + 12, 240, 28, 6, PENCIL);
        rect(g, x + 17, 228, 18, 13, PENCIL);
      }
    }
    line(g, x + 26, 228, x + 26, 276, 'rgba(38,50,74,0.35)', 2.5);
  };
  carriageWin(384, true, true, !alt);   // middle passenger loses his hat
  carriageWin(452, true, true, false);
  carriageWin(508, !alt, false, false); // last window goes dark in the copy
  // doors and details
  rect(g, 380, 292, 44, 62, '#25665e');
  line(g, 402, 292, 402, 354, '#1a2438', 3);
  circ(g, 396, 326, 3.4, MUSTARD); circ(g, 408, 326, 3.4, MUSTARD);
  text(g, 'NIGHT LINE', 492, 330, 15, CREAM, 'center', '700');
  circ(g, 330, 330, 7, MUSTARD);        // headlamp
  circ(g, 330, 330, 15, 'rgba(233,180,76,0.25)');
  // wheels
  for (const x of [348, 404, 478, 534]) {
    circ(g, x, 366, 17, '#141c2c'); circ(g, x, 366, 7, '#5b6b82');
  }
  rect(g, 312, 352, 256, 8, '#141c2c');

  // signal post between building and train; red becomes green
  rect(g, 292, 238, 7, 148, INK);
  rrect(g, 280, 196, 32, 56, 6, '#141c2c');
  circ(g, 296, 212, 9, alt ? '#3c4a63' : PENCIL);
  if (!alt) circ(g, 296, 212, 15, 'rgba(217,93,57,0.3)');
  circ(g, 296, 236, 9, alt ? '#4caf7d' : '#3c4a63');
  if (alt) circ(g, 296, 236, 15, 'rgba(76,175,125,0.3)');

  // platform surface and tracks
  rect(g, 0, 386, 330, 114, '#46536e');
  rect(g, 0, 386, 330, 7, '#f3e3bd');                 // the pale edge line
  for (let x = 8; x < 330; x += 44) rect(g, x, 386, 20, 7, INK);
  rect(g, 330, 386, 250, 114, '#232f49');
  for (let x = 338; x < 580; x += 34) rect(g, x, 398, 20, 74, '#1a2438');
  rect(g, 330, 404, 250, 6, '#8d99ae');
  rect(g, 330, 452, 250, 6, '#8d99ae');
  rect(g, 0, 472, 330, 28, '#39465f');

  // bench, newspaper, suitcase; the suitcase loses its stripe
  rect(g, 58, 416, 132, 9, '#8a5a3b');
  rect(g, 58, 394, 132, 8, '#a06a42');
  rect(g, 64, 388, 8, 62, INK); rect(g, 176, 388, 8, 62, INK);
  poly(g, [[78, 414], [112, 410], [114, 416], [80, 420]], CREAM);
  line(g, 84, 414, 108, 411, INK, 1.6);
  rrect(g, 206, 408, 62, 46, 7, '#8a5a3b');
  if (!alt) rect(g, 206, 426, 62, 9, CORAL);
  rect(g, 228, 408, 7, 46, '#6f4527'); rect(g, 246, 408, 7, 46, '#6f4527');
  g.strokeStyle = '#6f4527'; g.lineWidth = 5;
  g.beginPath(); g.arc(237, 408, 13, Math.PI, 0); g.stroke();
  rect(g, 214, 416, 14, 10, MUSTARD);                  // travel sticker
  // puddle catching the moon; the reflection is gone in the copy
  ell(g, 150, 470, 74, 13, '#2c3a58');
  if (!alt) {
    ell(g, 176, 470, 20, 5, 'rgba(243,227,189,0.75)');
    ell(g, 140, 474, 12, 3.4, 'rgba(243,227,189,0.45)');
  }
  ell(g, 452, 486, 60, 9, '#2c3a58');
  grain(g, 9876, 200, CREAM, 0.04);
}

// --- Scene 4: greenhouse morning --------------------------------------

function drawGreenhouse(g, alt, t) {
  rect(g, 0, 0, PANEL_W, 500, '#dcead2');
  // outside the glass: hills and sky
  rect(g, 0, 0, PANEL_W, 240, '#c7ded8');
  circ(g, 84, 66, 28, MUSTARD);
  cloud(g, 240, 56, 0.85, '#f3ead6');
  cloud(g, 452, 42, 0.7, '#f3ead6');
  ell(g, 90, 252, 190, 56, '#a9c48e');
  ell(g, 500, 258, 200, 62, '#93b47c');
  // a bird outside the glass; gone in the copy
  if (!alt) {
    ell(g, 472, 104, 15, 9, INK);
    circ(g, 486, 97, 7, INK);
    poly(g, [[492, 97], [502, 100], [492, 103]], MUSTARD);
    poly(g, [[458, 102], [440, 92], [444, 108]], INK);
    g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.arc(468, 96, 13, Math.PI * 1.05, Math.PI * 1.75); g.stroke();
    circ(g, 488, 95, 1.8, CREAM);
  }
  bird(g, 330, 120, 0.8, 'rgba(38,50,74,0.6)');
  // glass panes and frame
  g.strokeStyle = 'rgba(46,125,116,0.55)'; g.lineWidth = 5;
  for (let x = 0; x <= PANEL_W; x += 116) line(g, x, 0, x, 500, 'rgba(46,125,116,0.55)', 5);
  line(g, 0, 150, PANEL_W, 150, 'rgba(46,125,116,0.55)', 5);
  line(g, 0, 310, PANEL_W, 310, 'rgba(46,125,116,0.4)', 4);
  poly(g, [[0, 0], [290, 0], [0, 150]], 'rgba(255,255,255,0.16)');
  poly(g, [[348, 150], [580, 150], [580, 310]], 'rgba(255,255,255,0.1)');
  rect(g, 0, 452, PANEL_W, 48, '#c2a173');
  for (let x = 20; x < PANEL_W; x += 64) line(g, x, 452, x - 14, 500, 'rgba(90,60,35,0.35)', 2.5);

  // hanging plants; the middle vine is shorter in the copy
  const hanger = (x, vineLen) => {
    line(g, x, 0, x, 44, INK, 2.5);
    poly(g, [[x - 24, 44], [x + 24, 44], [x + 16, 76], [x - 16, 76]], CORAL);
    rect(g, x - 26, 38, 52, 9, '#b84a2c');
    ell(g, x, 36, 26, 12, SAGE);
    for (const dx of [-18, -6, 8, 19]) {
      const len = vineLen - Math.abs(dx) * 1.6;
      g.strokeStyle = '#6d8a58'; g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x + dx, 58);
      g.quadraticCurveTo(x + dx + 6, 58 + len * 0.55, x + dx - 2, 58 + len);
      g.stroke();
      for (let i = 1; i <= 3; i++) {
        ell(g, x + dx + (i % 2 ? 7 : -7), 58 + (len / 3.4) * i, 8, 4.5, SAGE);
      }
    }
  };
  hanger(118, 104);
  hanger(298, alt ? 52 : 118);
  hanger(478, 92);

  // potting bench, left, with seed trays
  rect(g, 34, 330, 240, 13, '#8a5a3b');
  rect(g, 46, 343, 13, 96, '#6f4527'); rect(g, 248, 343, 13, 96, '#6f4527');
  rect(g, 34, 402, 240, 9, '#a9805a');
  // pots on the bench; one is cracked in the copy
  const benchPot = (x, bloom, cracked) => {
    poly(g, [[x - 21, 330], [x + 21, 330], [x + 15, 296], [x - 15, 296]], CORAL);
    rect(g, x - 23, 288, 46, 10, '#b84a2c');
    for (let i = -1; i <= 1; i++) {
      line(g, x, 290, x + i * 13, 262 - (1 - Math.abs(i)) * 8, SAGE, 3.4);
      circ(g, x + i * 13, 258 - (1 - Math.abs(i)) * 8, 7.5, bloom);
      circ(g, x + i * 13, 258 - (1 - Math.abs(i)) * 8, 2.8, MUSTARD);
    }
    if (cracked) {
      g.strokeStyle = INK; g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(x - 4, 298); g.lineTo(x + 3, 308); g.lineTo(x - 3, 316); g.lineTo(x + 4, 328);
      g.stroke();
    }
  };
  benchPot(82, '#c96f9b', false);
  benchPot(152, CORAL, alt);
  benchPot(222, MUSTARD, false);
  // seed tray under the bench
  rect(g, 70, 384, 120, 18, '#37505e');
  for (let i = 0; i < 6; i++) {
    ell(g, 82 + i * 19, 380, 6, 9, SAGE);
    line(g, 82 + i * 19, 388, 82 + i * 19, 378, '#6d8a58', 2.6);
  }
  rect(g, 206, 376, 30, 26, CREAM);                    // seed packet
  circ(g, 221, 387, 7, CORAL); rect(g, 212, 396, 18, 3, INK);

  // the big monstera, right; one leaf is missing in the copy
  poly(g, [[448, 452], [536, 452], [524, 392], [460, 392]], TEAL);
  rect(g, 442, 384, 100, 12, '#25665e');
  const leaf = (x, y, s, ang) => {
    g.save(); g.translate(x, y); g.rotate(ang);
    ell(g, 0, -34 * s, 24 * s, 36 * s, '#3f7d4e');
    line(g, 0, 0, 0, -66 * s, '#2e5e3a', 3);
    for (const dy of [-22, -38, -52]) {
      line(g, 0, dy * s, -17 * s, (dy - 8) * s, '#dcead2', 3.4);
      line(g, 0, dy * s, 17 * s, (dy - 8) * s, '#dcead2', 3.4);
    }
    g.restore();
  };
  line(g, 492, 392, 452, 330, '#2e5e3a', 5);
  line(g, 492, 392, 492, 316, '#2e5e3a', 5);
  line(g, 492, 392, 536, 336, '#2e5e3a', 5);
  leaf(452, 336, 1, -0.5);
  leaf(492, 322, 1.15, 0);
  if (!alt) leaf(538, 342, 0.95, 0.55);
  leaf(470, 368, 0.8, -0.25);

  // butterfly over the bench; its wings change colour in the copy
  const bx = 352, by = 232 + Math.sin(t * 2.1) * 5;
  const wing = alt ? TEAL : CORAL;
  ell(g, bx - 17, by - 9, 17, 11, wing);
  ell(g, bx + 17, by - 9, 17, 11, wing);
  ell(g, bx - 13, by + 10, 13, 9, wing);
  ell(g, bx + 13, by + 10, 13, 9, wing);
  circ(g, bx - 19, by - 11, 4, CREAM); circ(g, bx + 19, by - 11, 4, CREAM);
  ell(g, bx, by, 4.5, 15, INK);
  circ(g, bx, by - 16, 5, INK);
  g.strokeStyle = INK; g.lineWidth = 2;
  g.beginPath(); g.arc(bx - 7, by - 24, 7, Math.PI, Math.PI * 1.7); g.stroke();
  g.beginPath(); g.arc(bx + 7, by - 24, 7, Math.PI * 1.3, Math.PI * 2); g.stroke();

  // tools leaning on the right frame
  line(g, 556, 452, 540, 356, '#8a5a3b', 6);
  poly(g, [[532, 356], [548, 356], [544, 330], [536, 330]], '#8d99ae');
  line(g, 522, 452, 512, 366, '#8a5a3b', 6);
  for (const dx of [-7, 0, 7]) line(g, 512 + dx, 366, 510 + dx, 340, '#8d99ae', 3.4);

  // tulip bed along the floor; one bloom is missing in the copy
  rect(g, 24, 452, 300, 10, '#6d8a58');
  const tulip = (x, c, bloom) => {
    line(g, x, 456, x, 424, '#4e7a3e', 3.6);
    ell(g, x - 8, 444, 9, 4.5, SAGE); ell(g, x + 8, 448, 9, 4.5, SAGE);
    if (!bloom) return;
    poly(g, [[x - 9, 424], [x - 9, 404], [x - 3, 414], [x, 402], [x + 3, 414], [x + 9, 404], [x + 9, 424]], c);
    ell(g, x, 424, 9, 5, c);
  };
  tulip(52, CORAL, true);
  tulip(96, MUSTARD, true);
  tulip(140, '#c96f9b', !alt);
  tulip(184, CORAL, true);
  tulip(228, '#e8e3d5', true);
  tulip(272, MUSTARD, true);

  // yellow watering can; it drips in the original, not in the copy
  poly(g, [[356, 452], [420, 452], [414, 402], [362, 402]], MUSTARD);
  rect(g, 362, 394, 52, 10, '#c9932f');
  poly(g, [[414, 414], [458, 388], [466, 398], [420, 430]], '#c9932f'); // spout
  ell(g, 464, 392, 10, 7, '#a87a24');                                   // rose head
  g.strokeStyle = '#c9932f'; g.lineWidth = 7;
  g.beginPath(); g.arc(352, 424, 20, Math.PI * 0.55, Math.PI * 1.55); g.stroke();
  g.beginPath(); g.arc(388, 396, 22, Math.PI, 0); g.stroke();
  if (!alt) {
    for (const [dx, dy] of [[462, 410], [472, 424], [456, 430], [468, 442]]) {
      ell(g, dx, dy, 3.2, 5, '#5b8fa8');
    }
  }
  // a snail on the monstera pot; its shell loses the spiral in the copy
  ell(g, 446, 380, 20, 8, '#c9b48a');
  circ(g, 462, 372, 6, '#c9b48a');
  line(g, 464, 368, 470, 356, '#c9b48a', 2.6); circ(g, 471, 355, 2.6, INK);
  line(g, 458, 367, 460, 354, '#c9b48a', 2.6); circ(g, 460, 353, 2.6, INK);
  circ(g, 440, 366, 15, CORAL);
  if (!alt) {
    g.strokeStyle = '#8a3b26'; g.lineWidth = 2.6;
    g.beginPath(); g.arc(440, 366, 10, 0.4, 5.2); g.stroke();
    g.beginPath(); g.arc(440, 366, 5.5, 0.4, 5.6); g.stroke();
    circ(g, 440, 366, 2, '#8a3b26');
  }
  grain(g, 2468, 220, INK, 0.04);
}

// --- the catalogue ------------------------------------------------------
// `r` is the click radius around each difference, in panel pixels.
// Labels are shown in the found-list as the player uncovers them.

export const SCENES = [
  {
    id: 'kiosk',
    name: 'Kiosk at Opening Time',
    sub: 'the morning street, twice',
    time: 150,
    draw: drawKiosk,
    diffs: [
      { x: 486, y: 80, r: 44, label: 'a cloud over the sun' },
      { x: 222, y: 92, r: 30, label: 'the middle bird' },
      { x: 225, y: 222, r: 34, label: 'one awning stripe' },
      { x: 124, y: 290, r: 34, label: 'a jar on the shelf' },
      { x: 262, y: 176, r: 30, label: 'the clock time' },
      { x: 498, y: 228, r: 40, label: 'the lit window' },
      { x: 196, y: 366, r: 38, label: "the cat's bell" },
      { x: 440, y: 458, r: 34, label: 'the second pigeon' },
    ],
  },
  {
    id: 'pantry',
    name: 'The Pantry Shelf',
    sub: 'breakfast, almost ready',
    time: 165,
    draw: drawPantry,
    diffs: [
      { x: 120, y: 176, r: 38, label: 'a flower on the sill' },
      { x: 482, y: 92, r: 38, label: 'a hanging pan' },
      { x: 388, y: 140, r: 36, label: 'a jar lid' },
      { x: 434, y: 232, r: 36, label: 'a bottle label' },
      { x: 412, y: 328, r: 38, label: 'a plate stripe' },
      { x: 316, y: 282, r: 38, label: 'the teapot steam' },
      { x: 212, y: 350, r: 36, label: 'apple or pear' },
      { x: 408, y: 360, r: 34, label: "the cup's handle" },
    ],
  },
  {
    id: 'platform',
    name: 'Last Train Platform',
    sub: 'platform 2, after dark',
    time: 180,
    draw: drawPlatform,
    diffs: [
      { x: 502, y: 68, r: 42, label: 'the moon' },
      { x: 206, y: 251, r: 38, label: 'the sign arrow' },
      { x: 250, y: 256, r: 36, label: 'the platform lamp' },
      { x: 410, y: 246, r: 40, label: "a passenger's hat" },
      { x: 534, y: 252, r: 40, label: 'the dark window' },
      { x: 296, y: 224, r: 36, label: 'the signal light' },
      { x: 237, y: 430, r: 40, label: 'the suitcase stripe' },
      { x: 162, y: 470, r: 42, label: 'the puddle reflection' },
    ],
  },
  {
    id: 'greenhouse',
    name: 'Greenhouse Morning',
    sub: 'everything growing, twice',
    time: 195,
    draw: drawGreenhouse,
    diffs: [
      { x: 472, y: 100, r: 40, label: 'the bird outside' },
      { x: 298, y: 128, r: 44, label: 'the hanging vine' },
      { x: 152, y: 312, r: 38, label: 'the cracked pot' },
      { x: 538, y: 306, r: 44, label: 'a monstera leaf' },
      { x: 352, y: 230, r: 42, label: "the butterfly's wings" },
      { x: 140, y: 414, r: 36, label: 'a tulip bloom' },
      { x: 464, y: 420, r: 40, label: 'the watering-can drips' },
      { x: 440, y: 366, r: 34, label: "the snail's shell" },
    ],
  },
];
