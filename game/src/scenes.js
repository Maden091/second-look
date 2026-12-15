// Second Look v2 — four printed pictures, each drawn twice.
// Every scene is one drawing function. The right-hand copy runs the same
// function with a set of "alt" ids switched on; each id flips exactly one
// big, readable thing (a colour, a missing object, an extra guest).
// Panel-local coordinates: 560 wide, 520 tall, origin top-left.

export const PANEL_W = 560;
export const PANEL_H = 520;

const INK = '#22304a';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function fill(c, colour) {
  c.fillStyle = colour;
  c.fill();
}
function box(c, x, y, w, h, colour, r = 0) {
  rr(c, x, y, w, h, r);
  fill(c, colour);
}
function disc(c, x, y, r, colour) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  fill(c, colour);
}
function ring(c, x, y, r, colour, width) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.stroke();
}
function stroke(c, colour, width) {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.stroke();
}
function seg(c, x1, y1, x2, y2, colour, width) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  stroke(c, colour, width);
}
function poly(c, pts, colour) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  fill(c, colour);
}
function ellipse(c, x, y, rx, ry, colour, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  fill(c, colour);
}
function label(c, text, x, y, size, colour, align = 'center', weight = 700) {
  c.fillStyle = colour;
  c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(text, x, y);
}
function outline(c, x, y, w, h, r, colour = INK, width = 3) {
  rr(c, x, y, w, h, r);
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.stroke();
}
// A soft printed shadow: offset translucent copy, never a blur glow.
function shadow(c, x, y, w, h, r = 8) {
  box(c, x + 5, y + 7, w, h, 'rgba(34,48,74,0.16)', r);
}

// ---------------------------------------------------------------- kitchen
// Coral wall, teal cabinets, one very smug cat. Differences are chunky:
// kettle colour, cat's hat, clock time, missing plant, fruit swap,
// curtain pattern, rug stripes, mouse guest.
function drawKitchen(c, alt) {
  box(c, 0, 0, PANEL_W, PANEL_H, '#f6dfc8');
  // wallpaper dots, quiet
  c.fillStyle = 'rgba(214,120,80,0.18)';
  for (let y = 26; y < 330; y += 44)
    for (let x = 24 + ((y / 44) % 2) * 22; x < PANEL_W; x += 44) {
      c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2); c.fill();
    }
  box(c, 0, 392, PANEL_W, 128, '#c98a5e');            // floor
  for (let x = 0; x < PANEL_W; x += 70) seg(c, x, 392, x - 26, 520, 'rgba(120,70,40,0.35)', 3);
  seg(c, 0, 392, PANEL_W, 392, '#a96f47', 4);

  // window with hills, top left
  shadow(c, 36, 34, 176, 176, 10);
  box(c, 36, 34, 176, 176, '#bfe3ea', 10);
  c.save(); rr(c, 36, 34, 176, 176, 10); c.clip();
  disc(c, alt.has('sun') ? 168 : 78, 78, 26, '#f4b942');        // diff: sun moves
  ellipse(c, 70, 196, 110, 52, '#7fb069');
  ellipse(c, 196, 206, 100, 46, '#5d9153');
  box(c, 36, 34, 176, 176, 'rgba(0,0,0,0)');
  c.restore();
  outline(c, 36, 34, 176, 176, 10, '#8a5a3b', 7);
  seg(c, 124, 34, 124, 210, '#8a5a3b', 6);
  seg(c, 36, 122, 212, 122, '#8a5a3b', 6);
  // curtains: plain vs polka dots
  for (const cx of [36, 172]) {
    box(c, cx, 34, 40, 128, '#d64550', 6);
    if (alt.has('curtain')) {
      c.fillStyle = '#fff3e0';
      for (let y = 56; y < 150; y += 30)
        for (let x = cx + 12; x < cx + 36; x += 18) {
          c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.fill();
        }
    }
  }
  seg(c, 28, 30, 220, 30, '#8a5a3b', 7);

  // clock, top right — hands jump three hours
  disc(c, 472, 92, 52, '#fff8ec');
  ring(c, 472, 92, 52, INK, 6);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    seg(c, 472 + Math.cos(a) * 42, 92 + Math.sin(a) * 42,
      472 + Math.cos(a) * 48, 92 + Math.sin(a) * 48, INK, 3);
  }
  const hourA = (alt.has('clock') ? 2 : 10) / 12 * Math.PI * 2 - Math.PI / 2;
  seg(c, 472, 92, 472 + Math.cos(hourA) * 30, 92 + Math.sin(hourA) * 30, INK, 7);
  seg(c, 472, 92, 472, 92 - 40, '#d64550', 5);
  disc(c, 472, 92, 6, INK);

  // shelf with jars
  box(c, 252, 150, 150, 12, '#8a5a3b', 4);
  const jarCols = ['#e9c46a', '#2a9d8f', '#e76f51'];
  jarCols.forEach((col, i) => {
    const jx = 268 + i * 48;
    box(c, jx, 104, 34, 46, col, 7);
    box(c, jx + 3, 96, 28, 10, INK, 4);
    box(c, jx + 6, 118, 22, 18, 'rgba(255,248,236,0.85)', 3);
  });

  // cabinets + counter
  box(c, 28, 300, 504, 96, '#1d7874');
  box(c, 16, 286, 528, 20, '#f1e3c8', 6);
  outline(c, 16, 286, 528, 20, 6, '#c9b18c', 3);
  for (let i = 0; i < 4; i++) {
    const dx = 44 + i * 126;
    outline(c, dx, 316, 104, 64, 8, 'rgba(255,248,236,0.55)', 3);
    disc(c, dx + 88, 348, 6, '#f4b942');
  }
  // stove rings
  ellipse(c, 108, 296, 44, 9, '#3c4657');
  ellipse(c, 196, 296, 34, 8, '#3c4657');

  // kettle: red vs teal, big and centre-left
  const kettle = alt.has('kettle') ? '#2a9d8f' : '#d64550';
  ellipse(c, 108, 262, 42, 34, kettle);
  box(c, 84, 224, 48, 18, kettle, 8);
  disc(c, 108, 220, 9, INK);
  poly(c, [[66, 252], [38, 228], [52, 218], [76, 238]], kettle);   // spout
  c.beginPath(); c.arc(146, 256, 22, -1.1, 1.1); stroke(c, INK, 8); // handle
  ellipse(c, 92, 250, 12, 20, 'rgba(255,255,255,0.35)', -0.4);
  // steam curls
  c.beginPath(); c.moveTo(44, 210);
  c.bezierCurveTo(34, 192, 56, 184, 46, 164); stroke(c, 'rgba(34,48,74,0.4)', 5);

  // fruit bowl: apples vs oranges
  poly(c, [[300, 282], [404, 282], [382, 306], [322, 306]], '#264653');
  const fruit = alt.has('fruit') ? '#f4842c' : '#c1272d';
  [[326, 268], [352, 258], [378, 268], [352, 276]].forEach(([fx, fy]) => {
    disc(c, fx, fy, 17, fruit);
    seg(c, fx, fy - 15, fx + 4, fy - 24, '#5d9153', 4);
    ellipse(c, fx - 6, fy - 6, 5, 8, 'rgba(255,255,255,0.4)', -0.5);
  });

  // plant on counter — vanishes in the copy
  if (!alt.has('plant')) {
    poly(c, [[452, 252], [500, 252], [492, 288], [460, 288]], '#e76f51');
    box(c, 448, 242, 56, 14, '#c7513a', 5);
    for (const [lx, ly, rot] of [[458, 214, -0.7], [476, 198, 0], [494, 214, 0.7], [466, 226, -0.35], [488, 226, 0.35]])
      ellipse(c, lx, ly, 11, 26, '#3e8914', rot);
  } else {
    // empty saucer left behind, so the spot still reads
    ellipse(c, 476, 288, 34, 8, '#d9c7a7');
  }

  // rug: stripes flip direction
  box(c, 120, 428, 320, 66, '#264653', 30);
  c.save(); rr(c, 120, 428, 320, 66, 30); c.clip();
  const stripeCols = ['#e9c46a', '#e76f51', '#f1e3c8'];
  for (let i = 0; i < 9; i++) {
    c.fillStyle = stripeCols[i % 3];
    if (alt.has('rug')) c.fillRect(120 + i * 38, 428, 18, 66);
    else c.fillRect(120, 428 + i * 9, 320, 4.5);
  }
  c.restore();
  outline(c, 120, 428, 320, 66, 30, 'rgba(34,48,74,0.5)', 3);

  // the cat, sitting on the rug like it pays rent
  const cx = 280, cy = 442;
  ellipse(c, cx, cy + 26, 46, 30, '#f2a65a');                    // body
  disc(c, cx, cy - 16, 32, '#f2a65a');                           // head
  poly(c, [[cx - 28, cy - 36], [cx - 34, cy - 64], [cx - 8, cy - 46]], '#f2a65a');
  poly(c, [[cx + 28, cy - 36], [cx + 34, cy - 64], [cx + 8, cy - 46]], '#f2a65a');
  poly(c, [[cx - 26, cy - 42], [cx - 29, cy - 56], [cx - 15, cy - 46]], '#d64550');
  poly(c, [[cx + 26, cy - 42], [cx + 29, cy - 56], [cx + 15, cy - 46]], '#d64550');
  disc(c, cx - 12, cy - 18, 4.5, INK);
  disc(c, cx + 12, cy - 18, 4.5, INK);
  poly(c, [[cx - 5, cy - 8], [cx + 5, cy - 8], [cx, cy - 2]], '#d64550');
  for (const s of [-1, 1]) {
    seg(c, cx + s * 18, cy - 6, cx + s * 40, cy - 10, INK, 2.5);
    seg(c, cx + s * 18, cy - 2, cx + s * 40, cy + 2, INK, 2.5);
  }
  c.beginPath(); c.arc(cx + 52, cy + 34, 30, 0.4, 2.4); stroke(c, '#e08a3c', 13); // tail
  ellipse(c, cx - 22, cy + 50, 16, 9, '#f7c08a');
  ellipse(c, cx + 22, cy + 50, 16, 9, '#f7c08a');
  if (alt.has('hat')) {                                          // diff: party hat
    poly(c, [[cx - 24, cy - 40], [cx + 24, cy - 40], [cx + 4, cy - 96]], '#2a9d8f');
    disc(c, cx + 4, cy - 98, 11, '#f4b942');
    seg(c, cx - 14, cy - 58, cx + 16, cy - 58, '#f4b942', 6);
  }

  // mouse guest appears bottom-right
  if (alt.has('mouse')) {
    ellipse(c, 492, 478, 30, 19, '#9aa5b1');
    disc(c, 464, 466, 15, '#9aa5b1');
    disc(c, 456, 452, 9, '#9aa5b1'); disc(c, 456, 452, 4.5, '#f2b8c6');
    disc(c, 458, 464, 3.5, INK);
    disc(c, 450, 472, 4, '#d64550');
    c.beginPath(); c.moveTo(520, 486);
    c.bezierCurveTo(544, 478, 540, 452, 526, 444); stroke(c, '#c98a9a', 5);
  } else {
    // cheese wedge waiting for nobody
    poly(c, [[452, 492], [516, 492], [516, 456]], '#f4b942');
    disc(c, 496, 478, 7, '#d99a26'); disc(c, 508, 466, 5, '#d99a26');
  }
}

// ------------------------------------------------------------- platform
// Indigo night, amber lamps, one train that may or may not be leaving.
// Diffs: moon phase, destination board, train stripe, lit windows count,
// suitcase colour, pigeon flock, clock, poster picture.
function drawPlatform(c, alt) {
  box(c, 0, 0, PANEL_W, PANEL_H, '#1d2440');
  // stars, fixed pattern so both copies match
  c.fillStyle = 'rgba(255,244,214,0.8)';
  const stars = [[40, 40], [120, 70], [210, 34], [300, 62], [390, 30], [470, 66],
    [530, 40], [80, 120], [250, 104], [350, 118], [500, 128], [160, 140]];
  for (const [sx, sy] of stars) { c.beginPath(); c.arc(sx, sy, 2.4, 0, Math.PI * 2); c.fill(); }
  // moon: full vs crescent
  disc(c, 84, 76, 34, '#f7e7b4');
  if (alt.has('moon')) disc(c, 104, 64, 30, '#1d2440');
  else { disc(c, 72, 66, 7, '#e8d194'); disc(c, 94, 88, 5, '#e8d194'); }

  // distant rooftops
  poly(c, [[0, 210], [0, 150], [70, 118], [140, 150], [140, 210]], '#141a30');
  poly(c, [[420, 210], [420, 140], [490, 108], [560, 140], [560, 210]], '#141a30');
  c.fillStyle = '#f4b942';
  for (const [wx, wy] of [[34, 168], [92, 182], [462, 160], [516, 176]]) c.fillRect(wx, wy, 13, 17);

  // station sign
  seg(c, 280, 44, 280, 92, '#0f1426', 8);
  shadow(c, 168, 92, 224, 52, 10);
  box(c, 168, 92, 224, 52, '#f1e3c8', 10);
  outline(c, 168, 92, 224, 52, 10, INK, 4);
  label(c, alt.has('board') ? 'LAST TRAIN  23:59' : 'NIGHT LINE  21:40', 280, 119, 25, INK);

  // clock on a post, left
  seg(c, 66, 210, 66, 330, '#0f1426', 10);
  disc(c, 66, 178, 38, '#fff8ec');
  ring(c, 66, 178, 38, INK, 6);
  const ha = (alt.has('clock') ? 11 : 8) / 12 * Math.PI * 2 - Math.PI / 2;
  seg(c, 66, 178, 66 + Math.cos(ha) * 20, 178 + Math.sin(ha) * 20, INK, 6);
  seg(c, 66, 178, 66 + 14, 178 - 24, '#d64550', 4);
  disc(c, 66, 178, 5, INK);

  // poster, right: rocket vs whale (nudged clear of the train's nose)
  c.save(); c.translate(16, -8);
  shadow(c, 448, 196, 84, 112, 6);
  box(c, 448, 196, 84, 112, '#f6dfc8', 6);
  outline(c, 448, 196, 84, 112, 6, INK, 4);
  if (alt.has('poster')) {
    ellipse(c, 486, 248, 25, 15, '#2a9d8f', -0.25);
    poly(c, [[506, 240], [522, 228], [520, 252]], '#2a9d8f');
    disc(c, 470, 244, 4, INK);
    for (const [bx, by, br] of [[466, 222, 5], [480, 212, 4], [494, 220, 3]]) ring(c, bx, by, br, '#7fb6c9', 3);
  } else {
    poly(c, [[490, 210], [508, 248], [472, 248]], '#d64550');
    box(c, 478, 248, 24, 26, '#e9c46a');
    disc(c, 490, 240, 8, '#bfe3ea'); ring(c, 490, 240, 8, INK, 3);
    poly(c, [[478, 274], [490, 296], [502, 274]], '#f4842c');
  }
  label(c, alt.has('poster') ? 'SWIM' : 'FLY', 490, 296, 15, INK);
  c.restore();

  // train body
  shadow(c, 96, 238, 372, 128, 18);
  box(c, 96, 238, 372, 128, '#31556e', 18);
  box(c, 96, 238, 372, 30, '#223d50', 18);
  // stripe: amber vs red, the loudest line on the train
  box(c, 96, 322, 372, 20, alt.has('stripe') ? '#d64550' : '#f4b942');
  // windows: one extra goes dark
  for (let i = 0; i < 5; i++) {
    const wx = 122 + i * 70;
    const dark = alt.has('window') && i === 3;
    box(c, wx, 278, 52, 38, dark ? '#16283a' : '#ffd98a', 8);
    outline(c, wx, 278, 52, 38, 8, '#16283a', 3);
    if (!dark && i % 2 === 0) { disc(c, wx + 26, 300, 11, '#8a5a3b'); box(c, wx + 13, 310, 26, 8, '#8a5a3b', 4); }
  }
  // door + step
  box(c, 428, 272, 34, 94, '#223d50', 6);
  box(c, 434, 282, 22, 34, '#ffd98a', 5);
  disc(c, 418, 352, 16, '#141a30'); disc(c, 150, 352, 16, '#141a30');
  disc(c, 418, 352, 6, '#9aa5b1'); disc(c, 150, 352, 6, '#9aa5b1');
  label(c, 'NIGHT LINE', 282, 254, 19, '#f1e3c8');

  // platform floor + edge line
  box(c, 0, 368, PANEL_W, 152, '#2c3350');
  box(c, 0, 368, PANEL_W, 10, '#f4b942');
  for (let x = 20; x < PANEL_W; x += 64) box(c, x, 386, 34, 6, 'rgba(255,248,236,0.25)', 3);

  // lamps
  for (const lx of [150, 410]) {
    seg(c, lx, 404, lx, 502, '#0f1426', 8);
    poly(c, [[lx - 20, 404], [lx + 20, 404], [lx, 382]], '#0f1426');
    disc(c, lx, 412, 14, '#ffd98a');
    ring(c, lx, 412, 14, INK, 4);
    ellipse(c, lx, 506, 52, 11, 'rgba(255,217,138,0.28)');
  }

  // traveller with suitcase: case swaps colour
  const tx = 268;
  disc(c, tx, 408, 17, '#e8b08a');
  poly(c, [[tx - 20, 396], [tx + 20, 396], [tx + 12, 380], [tx - 12, 380]], '#264653'); // hat
  box(c, tx - 22, 396, 44, 7, '#264653', 3);
  box(c, tx - 17, 424, 34, 52, '#7a4a6e', 10);                       // coat
  seg(c, tx - 8, 476, tx - 10, 506, INK, 9);
  seg(c, tx + 8, 476, tx + 12, 506, INK, 9);
  seg(c, tx + 16, 436, tx + 40, 462, '#7a4a6e', 11);                 // arm to case
  const caseCol = alt.has('case') ? '#2a9d8f' : '#c1272d';
  shadow(c, tx + 34, 458, 62, 46, 8);
  box(c, tx + 34, 458, 62, 46, caseCol, 8);
  outline(c, tx + 34, 458, 62, 46, 8, 'rgba(20,26,48,0.6)', 3);
  seg(c, tx + 52, 458, tx + 52, 446, INK, 5);
  seg(c, tx + 78, 458, tx + 78, 446, INK, 5);
  seg(c, tx + 52, 446, tx + 78, 446, INK, 5);
  box(c, tx + 56, 474, 18, 13, '#f1e3c8', 2);

  // pigeons: three vs five
  const pigeons = alt.has('pigeons')
    ? [[66, 486], [104, 500], [470, 492], [508, 478], [442, 504]]
    : [[66, 486], [104, 500], [470, 492]];
  for (const [px, py] of pigeons) {
    ellipse(c, px, py, 17, 12, '#8d99ae', -0.2);
    disc(c, px + 15, py - 9, 8, '#6c7a94');
    poly(c, [[px + 22, py - 9], [px + 30, py - 6], [px + 22, py - 4]], '#f4842c');
    disc(c, px + 17, py - 11, 2.2, '#141a30');
    poly(c, [[px - 14, py - 2], [px - 30, py - 12], [px - 26, py + 4]], '#6c7a94');
  }
}

// --------------------------------------------------------------- garden
// Cream sky, green lawn, bunting overhead. Diffs: bunting colours,
// tree apples, watering can, dog's bandana, sunflower count, picnic
// blanket pattern, butterfly, fence picket painted.
function drawGarden(c, alt) {
  box(c, 0, 0, PANEL_W, PANEL_H, '#fdf3d8');
  disc(c, 496, 66, 34, '#f4b942');
  ring(c, 496, 66, 44, 'rgba(244,185,66,0.45)', 6);
  // clouds
  for (const [clx, cly] of [[110, 66], [330, 48]]) {
    ellipse(c, clx, cly, 52, 24, '#ffffff');
    ellipse(c, clx + 36, cly + 6, 40, 19, '#ffffff');
    ellipse(c, clx - 38, cly + 8, 36, 17, '#ffffff');
  }
  box(c, 0, 330, PANEL_W, 190, '#7fb069');                    // lawn
  ellipse(c, 90, 356, 190, 44, '#8fbc77');
  ellipse(c, 480, 366, 180, 40, '#6da35c');
  // path stones
  for (const [px, py, pr] of [[252, 496, 34], [282, 462, 27], [262, 432, 21], [288, 406, 16]])
    ellipse(c, px, py, pr, pr * 0.42, '#e6d7b8');

  // picket fence
  for (let x = 8; x < PANEL_W - 20; x += 46) {
    const painted = alt.has('picket') && x === 8 + 46 * 8;
    poly(c, [[x, 330], [x + 13, 306], [x + 26, 330], [x + 26, 384], [x, 384]],
      painted ? '#d64550' : '#f6ead2');
    outline(c, x, 322, 26, 62, 2, 'rgba(138,90,59,0.35)', 2);
  }
  box(c, 0, 340, PANEL_W, 9, '#e9dcc0');
  box(c, 0, 366, PANEL_W, 9, '#e9dcc0');

  // bunting: flag palette flips
  const flagCols = alt.has('bunting')
    ? ['#2a9d8f', '#264653', '#7fb069', '#1d7874']
    : ['#d64550', '#f4b942', '#e76f51', '#f2a65a'];
  c.beginPath(); c.moveTo(0, 108);
  c.quadraticCurveTo(280, 176, 560, 100); stroke(c, INK, 3.5);
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11;
    const bx = (1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * 280 + t * t * 560;
    const by = (1 - t) * (1 - t) * 108 + 2 * (1 - t) * t * 176 + t * t * 100;
    poly(c, [[bx - 17, by], [bx + 17, by - 3], [bx, by + 38]], flagCols[i % 4]);
  }

  // apple tree, left
  poly(c, [[86, 392], [104, 392], [98, 268], [92, 268]], '#8a5a3b');
  seg(c, 95, 300, 52, 252, '#8a5a3b', 13);
  seg(c, 95, 286, 142, 240, '#8a5a3b', 12);
  for (const [lx, ly, lr] of [[95, 196, 74], [44, 238, 48], [148, 234, 52], [95, 140, 50]])
    disc(c, lx, ly, lr, '#4e8a3f');
  for (const [lx, ly, lr] of [[70, 176, 40], [126, 206, 36]]) disc(c, lx, ly, lr, '#5da34c');
  if (!alt.has('apples')) {
    for (const [ax, ay] of [[58, 210], [104, 158], [142, 226], [84, 252], [128, 186], [44, 262]]) {
      disc(c, ax, ay, 11, '#c1272d');
      seg(c, ax, ay - 10, ax + 3, ay - 17, '#5d3a1a', 3.5);
      ellipse(c, ax - 4, ay - 4, 3.5, 5, 'rgba(255,255,255,0.45)', -0.5);
    }
  }

  // sunflowers, right: three heads vs two
  const heads = alt.has('sunflowers') ? [[452, 252], [516, 226]] : [[452, 252], [486, 214], [516, 252]];
  for (const [hx, hy] of heads) {
    seg(c, hx, 392, hx, hy + 16, '#3e7a34', 7);
    ellipse(c, hx - 16, hy + 62, 20, 9, '#4e8a3f', -0.6);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ellipse(c, hx + Math.cos(a) * 24, hy + Math.sin(a) * 24, 13, 7, '#f4b942', a);
    }
    disc(c, hx, hy, 17, '#7a4a21');
    disc(c, hx - 5, hy - 4, 3, '#5d3a1a'); disc(c, hx + 6, hy + 5, 3, '#5d3a1a');
  }

  // picnic blanket: checks vs stripes
  c.save();
  poly(c, [[168, 430], [392, 430], [424, 504], [136, 504]], '#ffffff');
  c.clip();
  if (alt.has('blanket')) {
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#2a9d8f' : '#fdf3d8'; c.fillRect(136 + i * 37, 424, 37, 86); }
  } else {
    for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) {
      c.fillStyle = (x + y) % 2 ? '#d64550' : '#fdf3d8';
      c.fillRect(136 + x * 37, 424 + y * 22, 37, 22);
    }
  }
  c.restore();
  // basket + lemonade
  shadow(c, 196, 440, 74, 44, 8);
  box(c, 196, 440, 74, 44, '#c98a5e', 8);
  box(c, 190, 430, 86, 16, '#a96f47', 7);
  c.beginPath(); c.arc(233, 432, 30, Math.PI, 0); stroke(c, '#8a5a3b', 7);
  box(c, 316, 436, 30, 46, '#f7e7b4', 6);
  outline(c, 316, 436, 30, 46, 6, 'rgba(138,90,59,0.6)', 3);
  disc(c, 331, 432, 10, '#f4b942');
  seg(c, 338, 440, 352, 414, '#d64550', 5);

  // watering can: present vs gone (trowel left behind)
  if (!alt.has('can')) {
    box(c, 58, 446, 58, 44, '#2a9d8f', 10);
    poly(c, [[58, 462], [22, 436], [32, 426], [62, 448]], '#2a9d8f');
    disc(c, 28, 430, 11, '#1d7874');
    c.beginPath(); c.arc(122, 468, 20, -1.2, 1.2); stroke(c, '#1d7874', 8);
    box(c, 74, 432, 28, 16, '#1d7874', 6);
    for (const [dx, dy] of [[16, 452], [8, 470], [22, 484]]) disc(c, dx, dy, 4, '#7fb6c9');
  } else {
    seg(c, 62, 486, 96, 452, '#8a5a3b', 9);
    poly(c, [[96, 452], [122, 430], [132, 444], [108, 464]], '#9aa5b1');
  }

  // dog with bandana that changes colour
  const dx = 452, dy = 452;
  ellipse(c, dx, dy + 18, 44, 26, '#e8dcc8');
  disc(c, dx - 44, dy - 8, 24, '#e8dcc8');
  ellipse(c, dx - 58, dy - 16, 10, 20, '#b08968', 0.5);       // ear
  ellipse(c, dx - 62, dy + 2, 14, 10, '#f6ead2');             // muzzle
  disc(c, dx - 73, dy - 2, 5, INK);
  disc(c, dx - 48, dy - 14, 4, INK);
  poly(c, [[dx - 34, dy + 8], [dx - 8, dy + 10], [dx - 24, dy + 34]],
    alt.has('bandana') ? '#264653' : '#d64550');
  seg(c, dx + 40, dy + 6, dx + 66, dy - 18, '#e8dcc8', 11);  // tail up
  for (const lx of [-26, 24]) box(c, dx + lx - 7, dy + 34, 14, 24, '#e8dcc8', 6);
  disc(c, dx + 16, dy + 12, 13, '#c9a87c');                   // patch

  // butterfly arrives in the copy
  if (alt.has('butterfly')) {
    const bx = 322, by = 252;
    ellipse(c, bx - 17, by - 8, 18, 12, '#7a4a9e', -0.6);
    ellipse(c, bx + 17, by - 8, 18, 12, '#7a4a9e', 0.6);
    ellipse(c, bx - 13, by + 10, 13, 9, '#a06bc0', 0.5);
    ellipse(c, bx + 13, by + 10, 13, 9, '#a06bc0', -0.5);
    ellipse(c, bx, by, 5, 16, INK);
    seg(c, bx, by - 14, bx - 12, by - 28, INK, 3);
    seg(c, bx, by - 14, bx + 12, by - 28, INK, 3);
    disc(c, bx - 13, by - 29, 4, '#f4b942'); disc(c, bx + 13, by - 29, 4, '#f4b942');
  } else {
    // a plain flower where the butterfly would land
    seg(c, 322, 300, 322, 262, '#3e7a34', 5);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ellipse(c, 322 + Math.cos(a) * 13, 252 + Math.sin(a) * 13, 10, 6, '#f2b8c6', a);
    }
    disc(c, 322, 252, 8, '#f4b942');
  }
  // foreground flowers
  for (const [fx, fy, fc] of [[36, 500, '#d64550'], [150, 512, '#f4b942'], [512, 506, '#e76f51'], [420, 516, '#f2b8c6']]) {
    seg(c, fx, fy + 14, fx, fy, '#3e7a34', 4);
    disc(c, fx, fy - 4, 8, fc); disc(c, fx, fy - 4, 3.5, '#fff8ec');
  }
}

// --------------------------------------------------------------- harbour
// Deep teal water, coral boat, lighthouse. Diffs: sail emblem, lighthouse
// stripes, gull count, boat name, buoy colour, fish jump, flag, window lit.
function drawHarbour(c, alt) {
  box(c, 0, 0, PANEL_W, 300, '#cfe8dd');
  disc(c, 78, 70, 32, '#f4842c');
  ring(c, 78, 70, 42, 'rgba(244,132,44,0.4)', 6);
  for (const [clx, cly] of [[250, 58], [452, 92]]) {
    ellipse(c, clx, cly, 48, 21, '#ffffff');
    ellipse(c, clx + 34, cly + 6, 36, 16, '#ffffff');
  }
  // headland
  poly(c, [[0, 300], [0, 226], [120, 196], [216, 238], [216, 300]], '#5d9153');
  poly(c, [[560, 300], [560, 244], [470, 220], [400, 262], [400, 300]], '#6da35c');

  // lighthouse: stripes swap from coral to navy
  const stripe = alt.has('lighthouse') ? '#264653' : '#d64550';
  poly(c, [[128, 238], [142, 108], [178, 108], [192, 238]], '#fff8ec');
  c.save();
  poly(c, [[128, 238], [142, 108], [178, 108], [192, 238]], '#fff8ec'); c.clip();
  box(c, 120, 138, 84, 30, stripe);
  box(c, 120, 196, 84, 30, stripe);
  c.restore();
  box(c, 138, 84, 44, 26, INK, 5);
  box(c, 146, 90, 28, 16, alt.has('lamp') ? '#3c4657' : '#ffd98a', 4);
  poly(c, [[132, 84], [188, 84], [160, 58]], '#264653');
  box(c, 150, 202, 20, 36, '#264653', 8);
  if (!alt.has('lamp')) {
    poly(c, [[182, 96], [300, 66], [300, 128]], 'rgba(255,217,138,0.35)');
  }

  // sea
  box(c, 0, 300, PANEL_W, 220, '#1d7874');
  box(c, 0, 300, PANEL_W, 8, '#2a9d8f');
  c.strokeStyle = 'rgba(255,248,236,0.5)';
  c.lineWidth = 4; c.lineCap = 'round';
  const waves = [[40, 340], [150, 372], [60, 430], [470, 350], [500, 448], [210, 486], [380, 492], [120, 486]];
  for (const [wx, wy] of waves) {
    c.beginPath(); c.moveTo(wx, wy);
    c.quadraticCurveTo(wx + 18, wy - 10, wx + 36, wy);
    c.quadraticCurveTo(wx + 54, wy + 10, wx + 72, wy); c.stroke();
  }

  // gulls: two vs four
  const gulls = alt.has('gulls')
    ? [[300, 120], [368, 88], [428, 140], [338, 168]]
    : [[300, 120], [368, 88]];
  for (const [gx, gy] of gulls) {
    c.beginPath(); c.moveTo(gx - 22, gy);
    c.quadraticCurveTo(gx - 8, gy - 14, gx, gy);
    c.quadraticCurveTo(gx + 8, gy - 14, gx + 22, gy);
    stroke(c, INK, 4.5);
  }

  // fishing boat, centre stage
  const bx = 300, by = 372;
  seg(c, bx, by - 168, bx, by + 6, '#8a5a3b', 8);                    // mast
  // flag at the top: triangle vs pennant colours
  poly(c, [[bx, by - 168], [bx + 46, by - 156], [bx, by - 142]],
    alt.has('flag') ? '#264653' : '#d64550');
  // sail with emblem: sun vs anchor
  poly(c, [[bx + 8, by - 140], [bx + 8, by - 16], [bx + 108, by - 16]], '#fff3e0');
  outline(c, bx + 8, by - 140, 4, 4, 2, 'rgba(0,0,0,0)', 1);
  seg(c, bx + 8, by - 140, bx + 108, by - 16, '#d9c7a7', 3);
  if (alt.has('sail')) {
    seg(c, bx + 48, by - 104, bx + 48, by - 48, '#264653', 7);
    ring(c, bx + 48, by - 112, 10, '#264653', 6);
    seg(c, bx + 30, by - 88, bx + 66, by - 88, '#264653', 6);
    c.beginPath(); c.arc(bx + 48, by - 62, 22, 0.25, Math.PI - 0.25); stroke(c, '#264653', 7);
  } else {
    disc(c, bx + 46, by - 76, 20, '#f4b942');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      seg(c, bx + 46 + Math.cos(a) * 26, by - 76 + Math.sin(a) * 26,
        bx + 46 + Math.cos(a) * 36, by - 76 + Math.sin(a) * 36, '#f4842c', 5);
    }
  }
  // jib sail
  poly(c, [[bx - 8, by - 128], [bx - 8, by - 16], [bx - 88, by - 16]], '#f6dfc8');
  seg(c, bx - 8, by - 128, bx - 88, by - 16, '#d9c7a7', 3);
  // hull + name
  poly(c, [[bx - 118, by], [bx + 128, by], [bx + 92, by + 54], [bx - 80, by + 54]], '#c7513a');
  box(c, bx - 118, by - 4, 246, 14, '#8a3a28', 5);
  label(c, alt.has('name') ? 'SS NOODLE' : 'SS PEARL', bx + 4, by + 30, 24, '#fff3e0');
  ellipse(c, bx, by + 66, 130, 13, 'rgba(255,248,236,0.35)');
  // crates on deck
  box(c, bx - 96, by - 34, 40, 32, '#c98a5e', 4);
  seg(c, bx - 96, by - 34, bx - 56, by - 2, '#a96f47', 4);
  seg(c, bx - 56, by - 34, bx - 96, by - 2, '#a96f47', 4);
  disc(c, bx - 76, by - 42, 10, '#e76f51');

  // buoy: red vs yellow, bobbing right
  const buoy = alt.has('buoy') ? '#f4b942' : '#d64550';
  poly(c, [[486, 420], [514, 420], [506, 372], [494, 372]], buoy);
  box(c, 490, 392, 20, 12, '#fff8ec');
  disc(c, 500, 362, 9, buoy);
  ellipse(c, 500, 428, 34, 9, 'rgba(255,248,236,0.4)');

  // jumping fish appears in the copy, left foreground
  if (alt.has('fish')) {
    const fx = 104, fy = 440;
    c.beginPath(); c.moveTo(fx - 46, fy + 34);
    c.quadraticCurveTo(fx, fy - 30, fx + 52, fy + 30);
    stroke(c, 'rgba(255,248,236,0.65)', 4);
    ellipse(c, fx, fy, 38, 17, '#f4842c', -0.5);
    poly(c, [[fx - 30, fy + 14], [fx - 56, fy + 30], [fx - 50, fy - 2]], '#e76f51');
    disc(c, fx + 22, fy - 12, 4.5, INK);
    c.beginPath(); c.arc(fx + 8, fy - 4, 12, -1.2, 1.2); stroke(c, '#c7513a', 4);
    for (const [dx, dy] of [[fx - 30, fy + 40], [fx + 4, fy + 46], [fx + 38, fy + 40]])
      disc(c, dx, dy, 4.5, '#dff2ec');
  } else {
    // calm rings where the fish would jump
    ring(c, 104, 466, 30, 'rgba(255,248,236,0.5)', 4);
    ring(c, 104, 466, 16, 'rgba(255,248,236,0.5)', 4);
  }
  // dock posts foreground
  for (const px of [36, 524]) {
    box(c, px - 11, 448, 22, 72, '#6b4630', 6);
    box(c, px - 15, 442, 30, 14, '#8a5a3b', 5);
  }
}

// ------------------------------------------------------------ catalogue
// x/y are panel-local centres; r is the generous click radius. Every
// difference is a whole object or a whole colour, readable at thumbnail
// size — that is the v2 lesson from a mid-pack v1.
export const SCENES = [
  {
    id: 'kitchen', name: 'Sunny Kitchen', minutes: 3,
    ink: '#8a3a28', paper: '#f6dfc8', draw: drawKitchen,
    diffs: [
      { id: 'sun', x: 124, y: 78, r: 52, what: 'The sun slid across the window' },
      { id: 'curtain', x: 196, y: 96, r: 44, what: 'Polka dots on the curtains' },
      { id: 'clock', x: 472, y: 92, r: 56, what: 'The clock jumped three hours' },
      { id: 'kettle', x: 100, y: 252, r: 54, what: 'The kettle changed colour' },
      { id: 'fruit', x: 352, y: 268, r: 50, what: 'Apples became oranges' },
      { id: 'plant', x: 476, y: 244, r: 52, what: 'The plant vanished' },
      { id: 'hat', x: 284, y: 362, r: 52, what: 'The cat got a party hat' },
      { id: 'rug', x: 392, y: 460, r: 52, what: 'The rug stripes turned' },
    ],
  },
  {
    id: 'platform', name: 'Night Platform', minutes: 3,
    ink: '#f1e3c8', paper: '#232c4d', draw: drawPlatform,
    diffs: [
      { id: 'moon', x: 84, y: 76, r: 52, what: 'The moon took a bite' },
      { id: 'board', x: 280, y: 118, r: 62, what: 'The departure board changed' },
      { id: 'clock', x: 66, y: 178, r: 50, what: 'The station clock is wrong' },
      { id: 'poster', x: 506, y: 244, r: 54, what: 'Fly became swim' },
      { id: 'window', x: 358, y: 296, r: 48, what: 'One carriage window went dark' },
      { id: 'stripe', x: 200, y: 332, r: 54, what: 'The train stripe turned red' },
      { id: 'case', x: 333, y: 481, r: 52, what: 'The suitcase changed colour' },
      { id: 'pigeons', x: 486, y: 488, r: 58, what: 'Two extra pigeons arrived' },
    ],
  },
  {
    id: 'garden', name: 'Garden Party', minutes: 3,
    ink: '#33512a', paper: '#fdf3d8', draw: drawGarden,
    diffs: [
      { id: 'bunting', x: 280, y: 150, r: 64, what: 'The bunting changed colours' },
      { id: 'apples', x: 96, y: 210, r: 62, what: 'Every apple disappeared' },
      { id: 'sunflowers', x: 486, y: 230, r: 58, what: 'A sunflower went missing' },
      { id: 'butterfly', x: 322, y: 252, r: 52, what: 'A butterfly landed' },
      { id: 'picket', x: 389, y: 346, r: 46, what: 'One fence picket got painted' },
      { id: 'can', x: 76, y: 462, r: 56, what: 'The watering can is gone' },
      { id: 'blanket', x: 280, y: 466, r: 62, what: 'The blanket pattern changed' },
      { id: 'bandana', x: 431, y: 472, r: 50, what: "The dog's bandana changed colour" },
    ],
  },
  {
    id: 'harbour', name: 'Harbour Morning', minutes: 3,
    ink: '#17423f', paper: '#cfe8dd', draw: drawHarbour,
    diffs: [
      { id: 'lamp', x: 218, y: 96, r: 58, what: 'The lighthouse lamp went out' },
      { id: 'lighthouse', x: 160, y: 172, r: 56, what: 'The lighthouse stripes changed' },
      { id: 'gulls', x: 384, y: 126, r: 58, what: 'Two more gulls joined' },
      { id: 'flag', x: 323, y: 214, r: 48, what: 'The mast flag changed colour' },
      { id: 'sail', x: 348, y: 296, r: 58, what: 'The sail emblem swapped' },
      { id: 'name', x: 304, y: 402, r: 62, what: 'The boat got renamed' },
      { id: 'buoy', x: 500, y: 398, r: 52, what: 'The buoy turned yellow' },
      { id: 'fish', x: 104, y: 444, r: 58, what: 'A fish jumped' },
    ],
  },
];

// The title screen borrows the kitchen: one difference, circled, huge.
export const DEMO = { scene: 0, only: 'hat' };
