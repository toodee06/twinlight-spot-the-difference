// Every picture is painted here in code. There are no image files, no fonts to
// fetch and no libraries. Each scene is drawn twice per frame, once as the
// original and once with its hand placed changes, using the same seed and the
// same animation phase so the only differences are the intended ones.

import { seededPoints } from './rng.js';

const W = 600;
const H = 540;

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}
function circ(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
}
function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function poly(ctx, points, fill) {
  ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, colour, width = 3) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}
function curve(ctx, x1, y1, cx, cy, x2, y2, colour, width = 3) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}
function ring(ctx, x, y, r, colour, width = 4) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.stroke();
}
function star(ctx, x, y, r, fill, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function cloud(ctx, x, y, s, fill, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha;
  ell(ctx, x, y, 42 * s, 17 * s, fill);
  ell(ctx, x - 30 * s, y + 5 * s, 28 * s, 13 * s, fill);
  ell(ctx, x + 32 * s, y + 5 * s, 30 * s, 14 * s, fill);
  ell(ctx, x + 2 * s, y - 12 * s, 26 * s, 16 * s, fill);
  ctx.restore();
}
function gull(ctx, x, y, s, colour) {
  curve(ctx, x - 16 * s, y, x - 6 * s, y - 9 * s, x, y, colour, 3 * s);
  curve(ctx, x, y, x + 7 * s, y - 9 * s, x + 17 * s, y - 1 * s, colour, 3 * s);
  circ(ctx, x, y + 1 * s, 2.6 * s, colour);
}
function pine(ctx, x, y, s, dark, light) {
  rect(ctx, x - 4 * s, y - 18 * s, 8 * s, 20 * s, '#5b3a29');
  tri(ctx, x - 30 * s, y - 12 * s, x + 30 * s, y - 12 * s, x, y - 66 * s, dark);
  tri(ctx, x - 24 * s, y - 42 * s, x + 24 * s, y - 42 * s, x, y - 92 * s, light);
  tri(ctx, x - 17 * s, y - 70 * s, x + 17 * s, y - 70 * s, x, y - 112 * s, dark);
}
function roundTree(ctx, x, y, s, colours) {
  rect(ctx, x - 5 * s, y - 46 * s, 10 * s, 48 * s, '#6b4226');
  line(ctx, x, y - 40 * s, x - 24 * s, y - 66 * s, '#6b4226', 6 * s);
  line(ctx, x, y - 44 * s, x + 25 * s, y - 70 * s, '#6b4226', 6 * s);
  circ(ctx, x, y - 86 * s, 42 * s, colours[0]);
  circ(ctx, x - 34 * s, y - 64 * s, 30 * s, colours[1]);
  circ(ctx, x + 34 * s, y - 66 * s, 31 * s, colours[2]);
  circ(ctx, x - 12 * s, y - 104 * s, 27 * s, colours[1]);
  circ(ctx, x + 18 * s, y - 100 * s, 24 * s, colours[0]);
}
function cat(ctx, x, y, s, body = '#2e2a4f', belly = '#f4e3c2') {
  ell(ctx, x, y, 22 * s, 15 * s, body);
  circ(ctx, x + 17 * s, y - 13 * s, 13 * s, body);
  tri(ctx, x + 7 * s, y - 22 * s, x + 12 * s, y - 34 * s, x + 17 * s, y - 23 * s, body);
  tri(ctx, x + 20 * s, y - 24 * s, x + 27 * s, y - 34 * s, x + 29 * s, y - 21 * s, body);
  ell(ctx, x + 4 * s, y + 4 * s, 11 * s, 8 * s, belly);
  curve(ctx, x - 20 * s, y - 2 * s, x - 38 * s, y - 20 * s, x - 30 * s, y - 34 * s, body, 6 * s);
  circ(ctx, x + 13 * s, y - 14 * s, 2 * s, '#ffd166');
  circ(ctx, x + 22 * s, y - 14 * s, 2 * s, '#ffd166');
  line(ctx, x - 8 * s, y + 13 * s, x + 14 * s, y + 13 * s, body, 5 * s);
}
function person(ctx, x, y, s, coat, skin = '#f2b98a', hat = null) {
  ell(ctx, x, y + 42 * s, 20 * s, 5 * s, 'rgba(0,0,0,0.22)');
  poly(ctx, [[x - 15 * s, y + 42 * s], [x - 10 * s, y - 2 * s], [x + 10 * s, y - 2 * s], [x + 16 * s, y + 42 * s]], coat);
  circ(ctx, x, y - 16 * s, 13 * s, skin);
  ell(ctx, x, y - 24 * s, 14 * s, 8 * s, '#3a2c4f');
  if (hat) {
    ell(ctx, x, y - 25 * s, 21 * s, 6 * s, hat);
    rr(ctx, x - 11 * s, y - 40 * s, 22 * s, 16 * s, 6 * s, hat);
  }
  line(ctx, x - 11 * s, y + 6 * s, x - 22 * s, y + 26 * s, coat, 7 * s);
  line(ctx, x + 11 * s, y + 6 * s, x + 21 * s, y + 24 * s, coat, 7 * s);
}
function lantern(ctx, x, y, s, colour, glow = true) {
  if (glow) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, 42 * s);
    g.addColorStop(0, 'rgba(255,190,90,0.5)');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, 42 * s, 0, Math.PI * 2); ctx.fill();
  }
  line(ctx, x, y - 30 * s, x, y - 16 * s, 'rgba(20,16,50,0.8)', 2);
  ell(ctx, x, y, 17 * s, 20 * s, colour);
  ell(ctx, x, y, 9 * s, 20 * s, 'rgba(255,255,255,0.22)');
  curve(ctx, x - 17 * s, y - 8 * s, x, y - 2 * s, x + 17 * s, y - 8 * s, 'rgba(90,30,20,0.35)', 2);
  curve(ctx, x - 17 * s, y + 8 * s, x, y + 14 * s, x + 17 * s, y + 8 * s, 'rgba(90,30,20,0.35)', 2);
  rect(ctx, x - 7 * s, y - 23 * s, 14 * s, 5 * s, '#7a3b2e');
  rect(ctx, x - 7 * s, y + 18 * s, 14 * s, 5 * s, '#7a3b2e');
  line(ctx, x, y + 23 * s, x, y + 34 * s, '#ffd166', 3);
}
function flower(ctx, x, y, s, petal, centre = '#ffd166') {
  line(ctx, x, y, x, y - 16 * s, '#2e7d4f', 3 * s);
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    circ(ctx, x + Math.cos(a) * 8 * s, y - 22 * s + Math.sin(a) * 8 * s, 6.5 * s, petal);
  }
  circ(ctx, x, y - 22 * s, 5 * s, centre);
}
function sparkleField(ctx, seed, count, colour, alpha = 0.8) {
  ctx.save(); ctx.globalAlpha = alpha;
  for (const p of seededPoints(seed, count, W, H, 8)) circ(ctx, p.x, p.y, p.r, colour);
  ctx.restore();
}
function vignette(ctx, colour = 'rgba(10,12,40,0.18)') {
  const g = ctx.createRadialGradient(300, 250, 220, 300, 270, 470);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, colour);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

// ---------------------------------------------------------------- harbor
function drawHarbor(ctx, v, seed, t) {
  rect(ctx, 0, 0, W, H, grad(ctx, 0, 0, 0, 340, [[0, '#7fd4e8'], [0.45, '#ffd9a0'], [1, '#ffb27d']]));
  // Sun: big and golden on the left, smaller and coral on the right.
  const sunR = v ? 27 : 40;
  const glow = ctx.createRadialGradient(108, 92, 4, 108, 92, 95);
  glow.addColorStop(0, 'rgba(255,220,130,0.85)'); glow.addColorStop(1, 'rgba(255,220,130,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(108, 92, 95, 0, Math.PI * 2); ctx.fill();
  circ(ctx, 108, 92, sunR, v ? '#ff7a5c' : '#ffb84d');
  circ(ctx, 108, 92, sunR * 0.72, v ? '#ffa07a' : '#ffd166');
  cloud(ctx, 250, 62, 0.9, '#fff3df', 0.95);
  cloud(ctx, 430, 44, 0.7, '#ffe8d2', 0.9);
  cloud(ctx, 70, 170, 0.65, '#fff0dc', 0.75);
  // Distant headlands
  poly(ctx, [[0, 300], [90, 238], [190, 282], [270, 300]], '#7d8fc4');
  poly(ctx, [[330, 302], [450, 246], [600, 292], [600, 306], [330, 306]], '#6d80b8');
  // Sea
  rect(ctx, 0, 300, W, 240, grad(ctx, 0, 300, 0, 540, [[0, '#2fa8b8'], [0.5, '#1d7f9e'], [1, '#155e80']]));
  for (let i = 0; i < 26; i += 1) {
    const p = seededPoints(seed + 11, 26, W, 210, 10)[i];
    const y = 312 + p.y;
    const sway = Math.sin(t * 1.4 + p.phase) * 4;
    curve(ctx, p.x + sway, y, p.x + 14 + sway, y - 4, p.x + 30 + sway, y,
      i % 3 ? 'rgba(255,255,255,0.35)' : 'rgba(255,214,140,0.55)', 2.5);
  }
  // A distant sailboat on the horizon, the same in both pictures.
  tri(ctx, 404, 252, 404, 292, 432, 292, 'rgba(255,247,232,0.9)');
  tri(ctx, 398, 262, 398, 292, 378, 292, 'rgba(255,217,160,0.9)');
  poly(ctx, [[372, 296], [438, 296], [426, 308], [384, 308]], '#7a4a2b');
  ell(ctx, 108, 330, 52, 7, 'rgba(255,209,102,0.5)');
  ell(ctx, 108, 362, 38, 6, 'rgba(255,209,102,0.38)');
  ell(ctx, 108, 398, 26, 5, 'rgba(255,209,102,0.3)');
  // Gulls, one goes missing on the right.
  gull(ctx, 250, 108, 1, '#33506e'); gull(ctx, 392, 66, 0.8, '#33506e');
  gull(ctx, 452, 118, 0.9, '#33506e'); gull(ctx, 178, 140, 0.7, '#41627f');
  if (!v) gull(ctx, 318, 78, 1.15, '#223d59');
  // Shore houses, left
  const houses = [[18, 258, '#fff1d6', '#e4572e'], [74, 244, '#ffe3ec', '#7c4dbd'], [132, 262, '#e3f6f0', '#1d7f9e']];
  for (const [x, y, wall, roof] of houses) {
    rr(ctx, x, y, 52, 44, 3, wall);
    tri(ctx, x - 6, y + 2, x + 58, y + 2, x + 26, y - 26, roof);
    rr(ctx, x + 8, y + 12, 12, 14, 2, '#ffd166'); rr(ctx, x + 32, y + 12, 12, 14, 2, '#bfe9ff');
    rr(ctx, x + 20, y + 26, 13, 18, 2, '#6b4226');
  }
  // Lighthouse on its rock, right
  poly(ctx, [[452, 540], [486, 356], [560, 330], [600, 390], [600, 540]], '#4d5a7a');
  poly(ctx, [[486, 356], [560, 330], [600, 390], [540, 420], [492, 410]], '#5f6f94');
  for (let i = 0; i < 7; i += 1) circ(ctx, 490 + i * 16, 470 + (i % 3) * 22, 7, 'rgba(255,255,255,0.14)');
  poly(ctx, [[492, 336], [500, 196], [532, 196], [540, 336]], '#fff7e8');
  poly(ctx, [[497, 292], [535, 292], [538, 322], [494, 322]], '#e4572e');
  poly(ctx, [[500, 232], [532, 232], [534, 258], [498, 258]], '#e4572e');
  rr(ctx, 494, 182, 44, 16, 4, '#33506e');
  // Lamp room: lit gold on the left, dark glass on the right.
  if (!v) {
    const beam = ctx.createRadialGradient(516, 148, 2, 516, 148, 70);
    beam.addColorStop(0, 'rgba(255,224,130,0.9)'); beam.addColorStop(1, 'rgba(255,224,130,0)');
    ctx.fillStyle = beam; ctx.beginPath(); ctx.arc(516, 148, 70, 0, Math.PI * 2); ctx.fill();
  }
  rr(ctx, 500, 130, 32, 36, 4, v ? '#33506e' : '#ffd166');
  line(ctx, 516, 130, 516, 166, '#33506e', 3);
  tri(ctx, 494, 132, 538, 132, 516, 104, '#e4572e');
  circ(ctx, 516, 102, 5, '#33506e');
  rr(ctx, 508, 300, 16, 26, 7, '#33506e');
  // Bunting rope from a mast to the houses; one pennant vanishes on the right.
  curve(ctx, 70, 210, 190, 252, 330, 214, 'rgba(51,80,110,0.75)', 2.5);
  const pennants = ['#ff6b5e', '#ffd166', '#19b8a6', '#6c5ce7', '#ff9f43', '#4fc3f7', '#ff6b9d'];
  pennants.forEach((colour, i) => {
    if (v && i === 3) return;
    const px = 96 + i * 38;
    const py = 224 + Math.sin((i / 6) * Math.PI) * 14 - i * 1.5;
    tri(ctx, px - 11, py, px + 11, py - 2, px, py + 24, colour);
  });
  line(ctx, 70, 300, 70, 208, '#6b4226', 5);
  // Big sailboat, centre. Sail is striped teal on the right, plain cream left.
  line(ctx, 292, 238, 292, 372, '#5b3a29', 6);
  if (v) {
    tri(ctx, 298, 248, 298, 356, 372, 356, '#19b8a6');
    ctx.save();
    ctx.beginPath(); ctx.moveTo(298, 248); ctx.lineTo(298, 356); ctx.lineTo(372, 356); ctx.closePath(); ctx.clip();
    for (let i = 0; i < 5; i += 1) rect(ctx, 292, 258 + i * 24, 90, 11, '#fff7e8');
    ctx.restore();
  } else {
    tri(ctx, 298, 248, 298, 356, 372, 356, '#fff7e8');
    tri(ctx, 298, 248, 298, 356, 340, 356, '#ffe9bd');
  }
  tri(ctx, 286, 262, 286, 356, 228, 356, '#ffd9a0');
  star(ctx, 322, 318, 13, '#ff6b5e');
  poly(ctx, [[226, 366], [386, 366], [362, 402], [250, 402]], '#8a4b2a');
  rect(ctx, 226, 366, 160, 9, '#c97b4a');
  circ(ctx, 276, 388, 7, '#ffd166'); circ(ctx, 306, 388, 7, '#ffd166'); circ(ctx, 336, 388, 7, '#ffd166');
  ell(ctx, 306, 412, 92, 8, 'rgba(255,255,255,0.28)');
  // Small boat, left. Hull changes colour.
  line(ctx, 118, 300, 118, 380, '#5b3a29', 5);
  tri(ctx, 124, 308, 124, 368, 172, 368, '#fff1d6');
  tri(ctx, 112, 318, 112, 368, 76, 368, '#ffd9a0');
  poly(ctx, [[58, 376], [182, 376], [164, 408], [78, 408]], v ? '#6c5ce7' : '#e4572e');
  rect(ctx, 58, 376, 124, 8, v ? '#8f7bff' : '#ff8a5c');
  ell(ctx, 120, 416, 70, 7, 'rgba(255,255,255,0.25)');
  // Buoy
  ell(ctx, 438, 458, 34, 7, 'rgba(255,255,255,0.3)');
  poly(ctx, [[418, 452], [458, 452], [448, 420], [428, 420]], v ? '#19b8a6' : '#ff6b5e');
  rect(ctx, 424, 432, 28, 9, '#fff7e8');
  circ(ctx, 438, 414, 8, v ? '#0f7a6d' : '#c73e33');
  // Pier foreground
  poly(ctx, [[0, 540], [0, 468], [330, 452], [420, 540]], '#7a4a2b');
  for (let i = 0; i < 7; i += 1) line(ctx, 8 + i * 52, 540, 30 + i * 46, 462, 'rgba(60,32,16,0.45)', 4);
  line(ctx, 0, 470, 332, 454, '#a06a3c', 8);
  for (const px of [36, 150, 262]) { rect(ctx, px, 452, 13, 62, '#5b3a29'); circ(ctx, px + 6, 450, 9, '#8a5a34'); }
  // Barrels and crates
  for (const [bx, by] of [[352, 486], [392, 496]]) {
    rr(ctx, bx, by, 36, 46, 9, '#a06a3c');
    line(ctx, bx, by + 13, bx + 36, by + 13, '#6b4226', 4);
    line(ctx, bx, by + 33, bx + 36, by + 33, '#6b4226', 4);
  }
  rr(ctx, 478, 462, 68, 60, 5, '#c98d54');
  line(ctx, 478, 462, 546, 522, '#8a5a34', 5); line(ctx, 546, 462, 478, 522, '#8a5a34', 5);
  if (!v) star(ctx, 512, 492, 17, '#fff7e8'); else circ(ctx, 512, 492, 15, '#33506e');
  rr(ctx, 436, 492, 48, 42, 5, '#b57a44');
  line(ctx, 436, 492, 484, 534, '#7a4a2b', 4);
  // Rope coil, gull on a post, and the cat who only appears on the right.
  ring(ctx, 250, 500, 22, '#e8c98a', 6); ring(ctx, 250, 500, 12, '#d9b26a', 5);
  ell(ctx, 268, 438, 15, 10, '#fff7e8'); circ(ctx, 282, 430, 8, '#fff7e8');
  tri(ctx, 289, 430, 300, 434, 289, 437, '#ff9f43');
  if (v) cat(ctx, 154, 482, 1.05, '#2e2a4f');
  else { ell(ctx, 154, 496, 30, 6, 'rgba(60,32,16,0.35)'); }
  vignette(ctx);
}

// ---------------------------------------------------------------- market
function stall(ctx, x, y, w, awningA, awningB, striped) {
  // Warm interior glow and a back shelf, so stalls never read as empty frames.
  rr(ctx, x + 8, y + 52, w - 16, 70, 6, 'rgba(255,180,90,0.2)');
  line(ctx, x + 14, y + 92, x + w - 14, y + 92, 'rgba(255,233,189,0.35)', 4);
  for (let i = 0; i < 4; i += 1) {
    circ(ctx, x + 30 + i * ((w - 60) / 3), y + 76, 7, 'rgba(255,214,120,0.75)');
  }
  rect(ctx, x + 6, y + 54, 9, 120, '#5b3a29');
  rect(ctx, x + w - 15, y + 54, 9, 120, '#5b3a29');
  rr(ctx, x, y + 118, w, 58, 5, '#7a4a2b');
  rect(ctx, x, y + 118, w, 12, '#a06a3c');
  // Awning with a scalloped edge.
  ctx.save();
  ctx.beginPath(); ctx.moveTo(x - 12, y + 58); ctx.lineTo(x + 14, y);
  ctx.lineTo(x + w - 14, y); ctx.lineTo(x + w + 12, y + 58); ctx.closePath(); ctx.clip();
  rect(ctx, x - 12, y, w + 24, 60, awningA);
  if (striped) for (let i = 0; i < 7; i += 1) rect(ctx, x - 6 + i * (w / 6), y, w / 12, 60, awningB);
  ctx.restore();
  for (let i = 0; i < 6; i += 1) circ(ctx, x + 4 + i * ((w - 8) / 5), y + 58, 11, i % 2 && striped ? awningB : awningA);
}
function drawMarket(ctx, v, seed, t) {
  rect(ctx, 0, 0, W, H, grad(ctx, 0, 0, 0, 540, [[0, '#1b1f4b'], [0.55, '#3a2a63'], [1, '#572f52']]));
  sparkleField(ctx, seed + 21, 70, '#ffe9bd', 0.75);
  // Moon: full on the left, crescent on the right.
  const mg = ctx.createRadialGradient(524, 68, 2, 524, 68, 70);
  mg.addColorStop(0, 'rgba(255,233,189,0.75)'); mg.addColorStop(1, 'rgba(255,233,189,0)');
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(524, 68, 70, 0, Math.PI * 2); ctx.fill();
  circ(ctx, 524, 68, 30, '#ffe9bd');
  circ(ctx, 514, 58, 6, '#f2d49b'); circ(ctx, 534, 80, 5, '#f2d49b');
  if (v) circ(ctx, 540, 56, 27, '#232258');
  // Rooftops
  poly(ctx, [[0, 210], [0, 130], [70, 96], [140, 130], [210, 104], [300, 142], [380, 108], [470, 140], [540, 112], [600, 146], [600, 210]], '#241d4d');
  for (const [wx, wy] of [[42, 152], [112, 140], [248, 150], [420, 148], [540, 156], [330, 162]]) {
    rr(ctx, wx, wy, 16, 20, 3, '#ffd166');
    line(ctx, wx + 8, wy, wx + 8, wy + 20, '#8a5a34', 2);
  }
  // Two strings of lanterns. One lantern is missing on the right and the
  // round lantern at 148,128 changes colour.
  const rows = [
    { y: 96, sag: 34, xs: [52, 148, 248, 362, 462], colours: ['#ff9f43', '#ff6b5e', '#ffd166', '#ff6b9d', '#19b8a6'] },
    { y: 168, sag: 26, xs: [96, 206, 318, 428, 528], colours: ['#19b8a6', '#ffd166', '#ff6b5e', '#8f7bff', '#ff9f43'] },
  ];
  rows.forEach((row, rowIndex) => {
    curve(ctx, -10, row.y - 26, 300, row.y + row.sag, 610, row.y - 26, 'rgba(255,233,189,0.4)', 2);
    row.xs.forEach((x, i) => {
      if (v && rowIndex === 0 && i === 3) return;
      const y = row.y + Math.sin((x / W) * Math.PI) * row.sag * 0.55;
      let colour = row.colours[i];
      if (rowIndex === 0 && i === 1) colour = v ? '#19b8a6' : '#ff6b5e';
      const sway = Math.sin(t * 1.2 + x * 0.05) * 2;
      lantern(ctx, x + sway, y + 18, rowIndex === 0 ? 1.05 : 0.85, colour);
    });
  });
  // Ground with warm pools of light
  rect(ctx, 0, 448, W, 92, grad(ctx, 0, 448, 0, 540, [[0, '#4a2c50'], [1, '#2c1e42']]));
  for (const gx of [110, 300, 490]) ell(ctx, gx, 500, 110, 20, 'rgba(255,180,90,0.16)');
  for (let i = 0; i < 12; i += 1) line(ctx, i * 54, 540, i * 54 + 30, 452, 'rgba(255,233,189,0.07)', 5);
  // Side stalls
  stall(ctx, 16, 252, 168, '#19b8a6', '#fff7e8', true);
  stall(ctx, 416, 252, 168, '#6c5ce7', '#ffd166', true);
  // Centre stall awning: striped on the left, plain coral on the right.
  stall(ctx, 212, 218, 176, '#ff6b5e', '#fff7e8', !v);
  // Goods: jars left, fabric right
  for (let i = 0; i < 5; i += 1) {
    rr(ctx, 34 + i * 30, 352 - (i % 2) * 16, 22, 34, 7, ['#ffd166', '#ff6b9d', '#4fc3f7', '#7ac74f', '#ff9f43'][i]);
    rect(ctx, 38 + i * 30, 346 - (i % 2) * 16, 14, 7, '#7a3b2e');
  }
  for (let i = 0; i < 4; i += 1) {
    rr(ctx, 438 + i * 34, 344, 27, 44, 4, ['#ff6b9d', '#ffd166', '#19b8a6', '#ff9f43'][i]);
    line(ctx, 438 + i * 34, 358, 465 + i * 34, 358, 'rgba(255,255,255,0.5)', 3);
  }
  // Hanging sign: star on the left, crescent moon on the right.
  line(ctx, 92, 252, 92, 282, '#ffd166', 3);
  rr(ctx, 62, 282, 60, 48, 8, '#fff7e8');
  rr(ctx, 67, 287, 50, 38, 6, '#572f52');
  if (!v) star(ctx, 92, 306, 15, '#ffd166');
  else { circ(ctx, 92, 306, 14, '#ffd166'); circ(ctx, 100, 300, 12, '#572f52'); }
  // Fruit pile on the centre counter. Oranges become plums on the right.
  rr(ctx, 128, 424, 96, 30, 6, '#8a5a34');
  const fruit = v ? ['#8f7bff', '#6c5ce7', '#b39dff'] : ['#ff9f43', '#ffb84d', '#ff7a5c'];
  [[150, 414], [176, 408], [202, 414], [163, 396], [189, 396], [176, 384]].forEach(([fx, fy], i) => {
    circ(ctx, fx, fy, 15, fruit[i % 3]);
    ell(ctx, fx - 5, fy - 6, 5, 3, 'rgba(255,255,255,0.55)', -0.6);
  });
  // Centre counter goods: bread and bowls. An extra steaming bowl appears right.
  for (let i = 0; i < 3; i += 1) ell(ctx, 252 + i * 34, 366, 17, 11, '#e8b06a');
  const bowl = (bx, by) => {
    poly(ctx, [[bx - 24, by], [bx + 24, by], [bx + 15, by + 20], [bx - 15, by + 20]], '#4fc3f7');
    ell(ctx, bx, by, 24, 6, '#fff7e8');
    curve(ctx, bx - 8, by - 10, bx - 14, by - 24, bx - 7, by - 36, 'rgba(255,255,255,0.75)', 3);
    curve(ctx, bx + 8, by - 10, bx + 14, by - 24, bx + 7, by - 36, 'rgba(255,255,255,0.75)', 3);
  };
  bowl(330, 386);
  if (v) bowl(398, 428);
  // People. One shopper hat changes colour.
  person(ctx, 258, 420, 1, '#19b8a6', '#c97b4a', v ? '#ffd166' : '#ff6b5e');
  person(ctx, 452, 428, 0.95, '#ff6b9d', '#f2b98a', '#4fc3f7');
  person(ctx, 96, 442, 0.9, '#ffd166', '#8a5a34', null);
  // String lights over the walkway and bunting near the ground
  for (let i = 0; i < 9; i += 1) {
    const bx = 40 + i * 66;
    circ(ctx, bx, 470 + Math.sin(i * 1.3) * 6, 5, ['#ffd166', '#ff6b9d', '#4fc3f7'][i % 3]);
  }
  if (v) cat(ctx, 482, 492, 0.95, '#171233');
  else ell(ctx, 482, 506, 28, 6, 'rgba(0,0,0,0.3)');
  // Flower baskets dress the walkway in both pictures alike.
  for (const bx of [44, 548]) {
    poly(ctx, [[bx - 24, 508], [bx + 24, 508], [bx + 17, 534], [bx - 17, 534]], '#8a5a34');
    flower(ctx, bx - 13, 514, 0.85, '#ff8fab');
    flower(ctx, bx + 2, 510, 0.95, '#ffd166');
    flower(ctx, bx + 15, 514, 0.85, '#c77dff');
  }
  vignette(ctx, 'rgba(8,6,36,0.28)');
}

// ---------------------------------------------------------------- reef
function fish(ctx, x, y, s, colour, flip = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s);
  ell(ctx, 0, 0, 24, 12, colour);
  tri(ctx, -20, 0, -38, -14, -38, 14, colour);
  tri(ctx, -2, -10, 8, -22, 14, -8, 'rgba(255,255,255,0.45)');
  circ(ctx, 13, -3, 3.4, '#ffffff'); circ(ctx, 14, -3, 1.8, '#17203a');
  curve(ctx, 2, -9, 8, 0, 2, 9, 'rgba(255,255,255,0.65)', 3);
  ctx.restore();
}
function coralBranch(ctx, x, y, s, colour) {
  ctx.strokeStyle = colour; ctx.lineCap = 'round';
  const branch = (bx, by, angle, len, width, depth) => {
    const ex = bx + Math.cos(angle) * len;
    const ey = by + Math.sin(angle) * len;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey);
    ctx.lineWidth = width; ctx.stroke();
    circ(ctx, ex, ey, width * 0.62, colour);
    if (depth <= 0) return;
    branch(ex, ey, angle - 0.55, len * 0.72, width * 0.72, depth - 1);
    branch(ex, ey, angle + 0.5, len * 0.68, width * 0.72, depth - 1);
  };
  branch(x, y, -Math.PI / 2, 42 * s, 11 * s, 3);
}
function seaweed(ctx, x, y, s, colour, t, phase) {
  for (let i = -1; i <= 1; i += 1) {
    const sway = Math.sin(t * 1.3 + phase + i) * 8 * s;
    curve(ctx, x + i * 12 * s, y, x + i * 16 * s + sway, y - 55 * s,
      x + i * 10 * s - sway, y - 105 * s, colour, 8 * s);
  }
}
function drawReef(ctx, v, seed, t) {
  rect(ctx, 0, 0, W, H, grad(ctx, 0, 0, 0, 540, [[0, '#39c2d7'], [0.5, '#1d8fb8'], [1, '#0f5f8f']]));
  // Light rays
  ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = '#fff7c8';
  for (const rx of [60, 190, 330, 470]) poly(ctx, [[rx, 0], [rx + 46, 0], [rx + 130, 420], [rx + 40, 420]], '#fff7c8');
  ctx.restore();
  sparkleField(ctx, seed + 31, 55, '#dff7ff', 0.55);
  // Far reef silhouettes
  poly(ctx, [[0, 430], [70, 350], [150, 410], [230, 360], [330, 425], [430, 365], [530, 420], [600, 380], [600, 540], [0, 540]], 'rgba(15,90,130,0.55)');
  // Sand
  poly(ctx, [[0, 540], [0, 478], [150, 458], [330, 478], [470, 458], [600, 482], [600, 540]], '#f2d49b');
  for (const p of seededPoints(seed + 33, 40, W, 70, 8)) {
    ell(ctx, p.x, 472 + p.y, 9, 3, 'rgba(190,140,80,0.35)');
  }
  // Fish school. The lead fish changes colour; a lone fish vanishes right.
  const school = [[92, 108], [142, 138], [196, 112], [118, 176], [224, 162], [66, 150]];
  school.forEach(([fx, fy], i) => {
    const bob = Math.sin(t * 2 + i * 1.4) * 3;
    fish(ctx, fx, fy + bob, 0.85, i === 1 && v ? '#ff6b9d' : '#ffb84d');
  });
  if (!v) fish(ctx, 442, 118, 1.05, '#ffe066', -1);
  fish(ctx, 512, 176, 0.8, '#4fc3f7', -1);
  // Jellyfish drifting through the middle water, identical in both pictures.
  for (const [jx, jy, js, jc] of [[408, 268, 1, '#ff8fab'], [196, 286, 0.75, '#c77dff']]) {
    const bob = Math.sin(t * 1.4 + jx) * 4;
    ctx.save(); ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.arc(jx, jy + bob, 24 * js, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = jc; ctx.fill();
    ell(ctx, jx - 8 * js, jy - 10 * js + bob, 7 * js, 4 * js, 'rgba(255,255,255,0.6)', -0.5);
    for (let i = -2; i <= 2; i += 1) {
      curve(ctx, jx + i * 9 * js, jy + bob, jx + i * 12 * js + Math.sin(t * 2 + i) * 4,
        jy + 26 * js + bob, jx + i * 8 * js, jy + 48 * js + bob, jc, 4 * js);
    }
    ctx.restore();
  }
  fish(ctx, 70, 262, 0.9, '#ff8a5c');
  fish(ctx, 540, 300, 0.75, '#7ac74f', -1);
  // Turtle. Shell spots become a star pattern on the right.
  const ty = 184 + Math.sin(t * 1.1) * 4;
  ell(ctx, 252, ty + 26, 20, 11, '#3d9970', 0.6);
  ell(ctx, 352, ty + 28, 20, 11, '#3d9970', -0.6);
  ell(ctx, 302, ty, 62, 40, '#2e7d5b');
  ell(ctx, 302, ty - 4, 50, 31, '#43b581');
  if (!v) {
    for (const [sx, sy, sr] of [[278, ty - 14, 11], [316, ty - 18, 9], [300, ty + 8, 12], [336, ty + 6, 8], [264, ty + 8, 8]]) {
      circ(ctx, sx, sy, sr, '#1f5c40');
    }
  } else {
    star(ctx, 284, ty - 10, 16, '#ffd166');
    star(ctx, 326, ty + 6, 13, '#ffd166');
    star(ctx, 302, ty + 16, 10, '#ffe9bd');
  }
  circ(ctx, 372, ty - 8, 17, '#43b581');
  circ(ctx, 378, ty - 13, 3.4, '#17203a');
  curve(ctx, 380, ty + 1, 386, ty + 4, 390, ty, '#1f5c40', 2.5);
  // Bubbles. The largest one shrinks on the right.
  const bubbles = [[486, 300, 10], [504, 268, 13], [524, 232, v ? 12 : 24], [462, 336, 8], [96, 330, 9], [78, 296, 12]];
  for (const [bx, by, br] of bubbles) {
    ring(ctx, bx, by - ((t * 9 + bx) % 18), br, 'rgba(255,255,255,0.75)', 2.5);
    circ(ctx, bx - br * 0.35, by - br * 0.35 - ((t * 9 + bx) % 18), br * 0.22, 'rgba(255,255,255,0.85)');
  }
  // Seaweed and a sea flower that only blooms on the right.
  seaweed(ctx, 42, 500, 1.15, '#1d9e75', t, 0);
  seaweed(ctx, 560, 505, 1.3, '#178a63', t, 2);
  seaweed(ctx, 398, 510, 0.9, '#25b887', t, 4);
  if (v) flower(ctx, 76, 392, 1.5, '#ff6b9d', '#ffe066');
  else ell(ctx, 76, 384, 16, 10, '#178a63');
  // Corals. An extra branch grows on the right at 222,392.
  coralBranch(ctx, 150, 500, 1.15, '#ff6b5e');
  coralBranch(ctx, 452, 512, 0.95, '#ff9f43');
  coralBranch(ctx, 318, 518, 0.8, '#ff6b9d');
  if (v) coralBranch(ctx, 222, 452, 0.95, '#8f7bff');
  else ell(ctx, 222, 452, 34, 14, '#e8b06a');
  // Anemone tentacles
  for (let i = 0; i < 11; i += 1) {
    const ax = 250 + i * 9;
    curve(ctx, ax, 492, ax + Math.sin(t * 2 + i) * 6, 466, ax + 4, 448, '#ff8fab', 6);
    circ(ctx, ax + 4, 446, 5, '#ffc2d4');
  }
  // Octopus, wearing a tiny hat only on the right.
  for (let i = 0; i < 6; i += 1) {
    curve(ctx, 452 + i * 14, 448, 444 + i * 16, 476, 456 + i * 13, 492, '#b565d8', 11);
  }
  ell(ctx, 486, 410, 42, 38, '#c77dff');
  ell(ctx, 486, 398, 34, 28, '#d8a7ff');
  circ(ctx, 470, 414, 5, '#17203a'); circ(ctx, 502, 414, 5, '#17203a');
  curve(ctx, 476, 428, 486, 436, 496, 428, '#6c3483', 3);
  circ(ctx, 456, 428, 7, 'rgba(255,107,157,0.55)'); circ(ctx, 516, 428, 7, 'rgba(255,107,157,0.55)');
  if (v) {
    ell(ctx, 486, 374, 30, 8, '#ffd166');
    rr(ctx, 468, 348, 36, 28, 6, '#ffd166');
    rect(ctx, 468, 366, 36, 8, '#ff6b5e');
  }
  // Treasure chest: open with gems on the left, shut on the right.
  rr(ctx, 74, 452, 100, 52, 7, '#8a4b2a');
  rect(ctx, 74, 478, 100, 9, '#5b3a29');
  rect(ctx, 116, 452, 16, 52, '#ffd166');
  if (!v) {
    poly(ctx, [[74, 452], [86, 412], [162, 412], [174, 452]], '#a05a30');
    circ(ctx, 98, 446, 10, '#ff6b9d'); circ(ctx, 124, 440, 11, '#4fc3f7');
    circ(ctx, 150, 446, 10, '#7ac74f'); star(ctx, 124, 424, 10, '#ffe066');
  } else {
    poly(ctx, [[74, 452], [84, 428], [164, 428], [174, 452]], '#a05a30');
    circ(ctx, 124, 474, 10, '#ffd166'); circ(ctx, 124, 474, 4, '#8a5a34');
  }
  // Starfish changes colour; shells and pebbles dress the sand.
  star(ctx, 352, 494, 26, v ? '#19b8a6' : '#ff9f43', -0.4);
  circ(ctx, 352, 494, 6, 'rgba(255,255,255,0.6)');
  star(ctx, 206, 512, 16, '#ff6b9d', 0.3);
  for (const [sx, sy, sc] of [[44, 520, '#ffc2d4'], [420, 522, '#fff1d6'], [548, 516, '#ffc2d4'], [282, 524, '#dff7ff']]) {
    ell(ctx, sx, sy, 15, 9, sc);
    curve(ctx, sx - 12, sy + 4, sx, sy - 8, sx + 12, sy + 4, 'rgba(160,90,110,0.5)', 2);
  }
  vignette(ctx, 'rgba(6,40,80,0.22)');
}

// ---------------------------------------------------------------- camp
function drawCamp(ctx, v, seed, t) {
  rect(ctx, 0, 0, W, H, grad(ctx, 0, 0, 0, 360, [[0, '#2b3a67'], [0.55, '#7a5a8c'], [1, '#e8906f']]));
  sparkleField(ctx, seed + 41, 60, '#ffe9bd', 0.7);
  // Moon: full left, crescent right.
  circ(ctx, 512, 76, 29, '#ffe9bd');
  circ(ctx, 502, 66, 6, '#f2d49b'); circ(ctx, 522, 88, 5, '#f2d49b');
  if (v) circ(ctx, 528, 64, 26, '#33386b');
  cloud(ctx, 150, 70, 0.8, '#8d7bb8', 0.8);
  cloud(ctx, 360, 48, 0.65, '#a58ac4', 0.7);
  // Mountain and pine layers
  poly(ctx, [[0, 300], [120, 190], [230, 268], [340, 176], [470, 272], [600, 210], [600, 340], [0, 340]], '#3d4a7a');
  poly(ctx, [[104, 214], [120, 190], [138, 216], [126, 224], [114, 222]], '#eef4ff');
  poly(ctx, [[324, 200], [340, 176], [358, 202], [346, 210], [334, 208]], '#eef4ff');
  rect(ctx, 0, 330, W, 210, grad(ctx, 0, 330, 0, 540, [[0, '#2e6b4f'], [1, '#173d2e']]));
  const backPines = [[26, 372, 1.15], [86, 356, 0.95], [150, 378, 1.25], [452, 366, 1.1], [522, 382, 1.3], [578, 358, 1]];
  for (const [px, py, ps] of backPines) pine(ctx, px, py, ps, '#1d4d38', '#27684a');
  // Clearing
  ell(ctx, 300, 470, 250, 74, '#35795a');
  ell(ctx, 300, 462, 205, 58, '#3f8a66');
  for (const p of seededPoints(seed + 43, 46, W, 130, 10)) {
    line(ctx, p.x, 420 + p.y, p.x + 3, 408 + p.y, 'rgba(140,230,170,0.5)', 2.5);
  }
  // Fireflies, same in both pictures
  for (const p of seededPoints(seed + 47, 22, W, 300, 16)) {
    const fy = 190 + p.y * 0.9 + Math.sin(t * 1.6 + p.phase) * 5;
    circ(ctx, p.x, fy, 7, 'rgba(255,224,130,0.22)');
    circ(ctx, p.x, fy, 2.4, '#ffe082');
  }
  // Big branch with the owl, who leaves on the right.
  curve(ctx, -6, 150, 80, 176, 190, 158, '#4a2f22', 13);
  curve(ctx, 70, 166, 104, 140, 150, 132, '#4a2f22', 7);
  for (const [lx, ly] of [[36, 138], [84, 128], [140, 140], [176, 152]]) {
    circ(ctx, lx, ly, 20, '#27684a'); circ(ctx, lx + 14, ly + 8, 15, '#2e7d5b');
  }
  if (!v) {
    ell(ctx, 118, 168, 21, 27, '#8a5a34');
    ell(ctx, 118, 180, 13, 16, '#e8c98a');
    circ(ctx, 118, 146, 17, '#a06a3c');
    tri(ctx, 104, 136, 108, 122, 116, 134, '#8a5a34');
    tri(ctx, 132, 136, 128, 122, 120, 134, '#8a5a34');
    circ(ctx, 111, 146, 7, '#fff7e8'); circ(ctx, 125, 146, 7, '#fff7e8');
    circ(ctx, 111, 146, 3.4, '#17203a'); circ(ctx, 125, 146, 3.4, '#17203a');
    tri(ctx, 114, 154, 122, 154, 118, 160, '#ff9f43');
    ell(ctx, 96, 172, 8, 18, '#6b4226', 0.4); ell(ctx, 140, 172, 8, 18, '#6b4226', -0.4);
  }
  // Tent. Door flap is teal on the left, coral on the right.
  ell(ctx, 300, 428, 132, 16, 'rgba(0,0,0,0.25)');
  poly(ctx, [[196, 424], [300, 252], [404, 424]], '#e8873a');
  poly(ctx, [[300, 252], [404, 424], [330, 424]], '#d9772e');
  poly(ctx, [[196, 424], [300, 252], [272, 424]], '#f09a4d');
  line(ctx, 300, 252, 300, 232, '#5b3a29', 5);
  tri(ctx, 300, 232, 300, 252, 328, 242, '#ff6b5e');
  poly(ctx, [[262, 424], [300, 330], [338, 424]], v ? '#ff6b5e' : '#19b8a6');
  poly(ctx, [[300, 330], [338, 424], [306, 424]], v ? '#e05246' : '#0f7a6d');
  line(ctx, 262, 424, 206, 446, 'rgba(255,247,232,0.65)', 2.5);
  line(ctx, 338, 424, 394, 446, 'rgba(255,247,232,0.65)', 2.5);
  circ(ctx, 206, 446, 4, '#ffd166'); circ(ctx, 394, 446, 4, '#ffd166');
  // Lantern on a stump: glowing left, dark right.
  rr(ctx, 432, 392, 40, 34, 5, '#6b4226');
  ell(ctx, 452, 392, 20, 7, '#a06a3c');
  if (!v) {
    const g = ctx.createRadialGradient(452, 352, 2, 452, 352, 66);
    g.addColorStop(0, 'rgba(255,214,120,0.85)'); g.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(452, 352, 66, 0, Math.PI * 2); ctx.fill();
  }
  rr(ctx, 438, 330, 28, 44, 6, '#33506e');
  rr(ctx, 443, 337, 18, 30, 4, v ? '#5a6b8c' : '#ffd166');
  curve(ctx, 440, 330, 452, 314, 464, 330, '#33506e', 4);
  // Backpack changes colour.
  rr(ctx, 140, 414, 56, 62, 16, v ? '#ff6b9d' : '#4fc3f7');
  rr(ctx, 152, 442, 32, 26, 8, v ? '#e0528a' : '#2f8fc4');
  curve(ctx, 154, 416, 168, 398, 182, 416, v ? '#e0528a' : '#2f8fc4', 6);
  rect(ctx, 140, 434, 56, 8, 'rgba(255,255,255,0.4)');
  circ(ctx, 168, 455, 5, '#ffd166');
  // Campfire. Flame is tall on the left, small on the right.
  ell(ctx, 318, 488, 62, 14, 'rgba(0,0,0,0.28)');
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ell(ctx, 318 + Math.cos(a) * 52, 482 + Math.sin(a) * 13, 12, 8, '#8b93a3');
  }
  line(ctx, 282, 478, 354, 462, '#6b4226', 11);
  line(ctx, 354, 478, 282, 462, '#7a4a2b', 11);
  const flame = v ? 0.55 : 1;
  const flicker = 1 + Math.sin(t * 7) * 0.05;
  poly(ctx, [[318, 452 - 58 * flame * flicker], [344, 452], [292, 452]], '#ff7a3c');
  poly(ctx, [[318, 452 - 40 * flame * flicker], [336, 452], [300, 452]], '#ffb84d');
  poly(ctx, [[318, 452 - 22 * flame * flicker], [328, 452], [308, 452]], '#ffe082');
  for (let i = 0; i < 7; i += 1) {
    circ(ctx, 300 + i * 6, 420 - ((t * 22 + i * 13) % 44), 2.4, '#ffd166');
  }
  // Log seats, mug, guitar leaning nearby
  rr(ctx, 216, 478, 74, 20, 10, '#8a5a34'); ell(ctx, 216, 488, 9, 10, '#e8c98a');
  rr(ctx, 352, 482, 70, 19, 10, '#8a5a34'); ell(ctx, 422, 491, 9, 9, '#e8c98a');
  rr(ctx, 238, 462, 15, 17, 3, '#ff6b5e');
  ell(ctx, 540, 462, 24, 30, '#c97b4a', 0.35); circ(ctx, 540, 462, 10, '#5b3a29');
  line(ctx, 552, 438, 576, 398, '#8a5a34', 8);
  // Mushrooms: three on the left, one on the right.
  const mushroom = (mx, my, s) => {
    rr(ctx, mx - 6 * s, my - 16 * s, 12 * s, 18 * s, 5 * s, '#fff1d6');
    ell(ctx, mx, my - 18 * s, 20 * s, 13 * s, '#e4572e');
    circ(ctx, mx - 8 * s, my - 22 * s, 3.4 * s, '#fff7e8');
    circ(ctx, mx + 7 * s, my - 18 * s, 2.8 * s, '#fff7e8');
  };
  mushroom(486, 492, 1.15);
  if (!v) { mushroom(448, 500, 0.85); mushroom(524, 502, 0.75); }
  // Rabbit appears on the right.
  if (v) {
    ell(ctx, 84, 492, 24, 16, '#eef1f5');
    circ(ctx, 104, 478, 14, '#eef1f5');
    ell(ctx, 98, 452, 6, 18, '#eef1f5', -0.15); ell(ctx, 98, 452, 3, 12, '#ffc2d4', -0.15);
    ell(ctx, 112, 454, 6, 17, '#eef1f5', 0.2); ell(ctx, 112, 454, 3, 11, '#ffc2d4', 0.2);
    circ(ctx, 108, 476, 3, '#17203a'); circ(ctx, 117, 482, 3, '#ff6b9d');
    circ(ctx, 60, 488, 8, '#ffffff');
  } else {
    flower(ctx, 74, 508, 0.9, '#ff8fab'); flower(ctx, 98, 512, 0.8, '#ffd166');
  }
  flower(ctx, 140, 516, 0.85, '#c77dff'); flower(ctx, 560, 522, 0.9, '#ff8fab');
  vignette(ctx, 'rgba(10,20,30,0.26)');
}

// ---------------------------------------------------------------- observatory
function drawObservatory(ctx, v, seed, t) {
  rect(ctx, 0, 0, W, H, grad(ctx, 0, 0, 0, 540, [[0, '#10173d'], [0.6, '#26306b'], [1, '#3a3f7d']]));
  // Milky Way band
  ctx.save();
  ctx.translate(300, 150); ctx.rotate(-0.42);
  const band = ctx.createLinearGradient(0, -70, 0, 70);
  band.addColorStop(0, 'rgba(190,200,255,0)');
  band.addColorStop(0.5, 'rgba(205,215,255,0.34)');
  band.addColorStop(1, 'rgba(190,200,255,0)');
  ctx.fillStyle = band; ctx.fillRect(-430, -70, 860, 140);
  ctx.restore();
  sparkleField(ctx, seed + 51, 130, '#ffffff', 0.9);
  sparkleField(ctx, seed + 53, 40, '#ffe9bd', 0.8);
  // Comet, gone on the right.
  if (!v) {
    const tail = ctx.createLinearGradient(70, 130, 150, 80);
    tail.addColorStop(0, 'rgba(140,220,255,0)');
    tail.addColorStop(1, 'rgba(190,240,255,0.9)');
    ctx.strokeStyle = tail; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(66, 134); ctx.lineTo(140, 84); ctx.lineWidth = 13; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(80, 146); ctx.lineTo(142, 90); ctx.lineWidth = 6; ctx.stroke();
    circ(ctx, 146, 82, 13, '#dff7ff'); circ(ctx, 146, 82, 7, '#ffffff');
  }
  // Ringed planet. Rings vanish on the right, leaving a striped ball.
  circ(ctx, 468, 104, 30, '#ffb84d');
  ctx.save();
  ctx.beginPath(); ctx.arc(468, 104, 30, 0, Math.PI * 2); ctx.clip();
  rect(ctx, 438, 88, 60, 9, '#ff9f43'); rect(ctx, 438, 106, 60, 8, '#e8873a');
  rect(ctx, 438, 120, 60, 7, '#ffd166');
  ctx.restore();
  if (!v) {
    ctx.save(); ctx.translate(468, 104); ctx.rotate(-0.32);
    ctx.beginPath(); ctx.ellipse(0, 0, 56, 15, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffe9bd'; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 56, 15, 0, 0.15, Math.PI - 0.15);
    ctx.strokeStyle = 'rgba(255,233,189,0.35)'; ctx.lineWidth = 7; ctx.stroke();
    ctx.restore();
  }
  // Constellation. The brightest star is missing on the right.
  const constellation = [[252, 118], [282, 96], [302, 150], [336, 128], [362, 164], [322, 196]];
  ctx.strokeStyle = 'rgba(190,210,255,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath();
  constellation.forEach(([cx, cy], i) => { if (i === 0) ctx.moveTo(cx, cy); else ctx.lineTo(cx, cy); });
  ctx.stroke();
  constellation.forEach(([cx, cy], i) => {
    if (v && i === 2) { circ(ctx, cx, cy, 2, 'rgba(255,255,255,0.5)'); return; }
    star(ctx, cx, cy, i === 2 ? 13 : 8, '#ffe9bd');
  });
  circ(ctx, 84, 226, 20, '#eef4ff'); circ(ctx, 76, 218, 5, '#d5def2'); circ(ctx, 92, 234, 4, '#d5def2');
  // Hills
  poly(ctx, [[0, 540], [0, 380], [170, 330], [380, 372], [600, 330], [600, 540]], '#22355c');
  poly(ctx, [[0, 540], [0, 440], [220, 402], [450, 438], [600, 414], [600, 540]], '#2c4a6e');
  for (const [px, py, ps] of [[36, 452, 1.2], [92, 436, 0.9], [548, 446, 1.25], [500, 428, 0.85]]) {
    pine(ctx, px, py, ps, '#173d2e', '#1f5240');
  }
  // Observatory building and dome
  ell(ctx, 280, 404, 150, 18, 'rgba(0,0,0,0.3)');
  rr(ctx, 188, 300, 184, 102, 8, '#e8e2d4');
  rect(ctx, 188, 300, 184, 14, '#cbbfa5');
  for (let i = 0; i < 6; i += 1) line(ctx, 196 + i * 32, 402, 196 + i * 32, 318, 'rgba(140,120,90,0.35)', 3);
  ctx.beginPath(); ctx.arc(280, 302, 96, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = grad(ctx, 190, 200, 380, 302, [[0, '#8fa3c8'], [0.6, '#5f76a8'], [1, '#42598c']]);
  ctx.fill();
  for (let i = 0; i < 5; i += 1) {
    curve(ctx, 280, 206, 220 + i * 30, 250, 196 + i * 42, 302, 'rgba(230,240,255,0.4)', 3);
  }
  // Dome slit and telescope. Tube is brass left, violet right.
  poly(ctx, [[318, 214], [352, 226], [338, 302], [306, 302]], '#10173d');
  ctx.save(); ctx.translate(356, 268); ctx.rotate(-0.62);
  rr(ctx, -14, -62, 28, 96, 10, v ? '#8f7bff' : '#d9a441');
  rr(ctx, -17, -70, 34, 18, 6, v ? '#6c5ce7' : '#b57f2a');
  rect(ctx, -14, -20, 28, 8, 'rgba(255,255,255,0.45)');
  ctx.restore();
  line(ctx, 340, 300, 322, 340, '#33506e', 7); line(ctx, 340, 300, 362, 340, '#33506e', 7);
  // Window: warm light left, dark right.
  if (!v) {
    const g = ctx.createRadialGradient(238, 292, 2, 238, 292, 52);
    g.addColorStop(0, 'rgba(255,214,120,0.7)'); g.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(238, 292, 52, 0, Math.PI * 2); ctx.fill();
  }
  // The window sits on the dome base band so both variants read clearly.
  rr(ctx, 222, 276, 32, 34, 14, v ? '#33506e' : '#ffd166');
  line(ctx, 238, 276, 238, 310, '#8a6a3a', 3);
  rr(ctx, 322, 348, 34, 54, 14, '#6b4226');
  circ(ctx, 348, 376, 4, '#ffd166');
  rr(ctx, 212, 340, 26, 30, 4, '#ffd166'); rr(ctx, 262, 340, 26, 30, 4, '#bfe9ff');
  // Small dish, bigger on the right.
  const dishR = v ? 40 : 26;
  line(ctx, 96, 392, 96, 356, '#8fa3c8', 7);
  ctx.save(); ctx.translate(96, 348); ctx.rotate(-0.7);
  ctx.beginPath(); ctx.ellipse(0, 0, dishR, dishR * 0.42, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#dfe8f7'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, dishR * 0.7, dishR * 0.28, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#b9c9e4'; ctx.fill();
  ctx.restore();
  line(ctx, 96, 348, 118, 326, '#8fa3c8', 4); circ(ctx, 120, 324, 5, '#ff6b5e');
  // Path with lamps. One lamp burns teal on the right instead of gold.
  poly(ctx, [[330, 540], [356, 402], [386, 402], [440, 540]], '#47648c');
  const lamp = (lx, ly, colour) => {
    line(ctx, lx, ly + 34, lx, ly, '#22355c', 5);
    const g = ctx.createRadialGradient(lx, ly - 6, 2, lx, ly - 6, 34);
    g.addColorStop(0, 'rgba(255,224,150,0.75)'); g.addColorStop(1, 'rgba(255,224,150,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly - 6, 34, 0, Math.PI * 2); ctx.fill();
    circ(ctx, lx, ly - 6, 10, colour);
    tri(ctx, lx - 14, ly - 14, lx + 14, ly - 14, lx, ly - 28, '#22355c');
  };
  lamp(452, 426, v ? '#19b8a6' : '#ffd166');
  lamp(322, 468, '#ffd166');
  lamp(486, 492, '#ffd166');
  // Village below. One roof changes colour.
  const village = [
    [52, 470, '#e4572e'], [128, 486, '#6c5ce7'], [176, 462, v ? '#19b8a6' : '#e4572e'],
    [238, 492, '#d9772e'], [96, 512, '#7a4a8c'],
  ];
  for (const [hx, hy, roof] of village) {
    rr(ctx, hx - 30, hy - 18, 60, 42, 4, '#f2e6cf');
    tri(ctx, hx - 38, hy - 16, hx + 38, hy - 16, hx, hy - 46, roof);
    rr(ctx, hx - 18, hy - 6, 13, 15, 2, '#ffd166');
    rr(ctx, hx + 7, hy - 6, 13, 15, 2, '#ffe9bd');
    rr(ctx, hx - 6, hy + 4, 13, 20, 5, '#6b4226');
  }
  // Fox appears on the right.
  if (v) {
    ell(ctx, 516, 496, 26, 15, '#e8873a');
    tri(ctx, 534, 484, 556, 492, 536, 502, '#f5a65b');
    tri(ctx, 530, 478, 534, 462, 542, 476, '#e8873a');
    tri(ctx, 544, 480, 552, 466, 556, 482, '#e8873a');
    circ(ctx, 544, 490, 3, '#17203a');
    poly(ctx, [[492, 490], [462, 478], [468, 504], [494, 506]], '#e8873a');
    poly(ctx, [[470, 482], [462, 478], [468, 504], [478, 500]], '#fff7e8');
    line(ctx, 502, 508, 502, 522, '#b55f24', 6); line(ctx, 530, 508, 530, 522, '#b55f24', 6);
  } else {
    flower(ctx, 506, 518, 0.8, '#8f7bff'); flower(ctx, 532, 522, 0.7, '#ff8fab');
  }
  vignette(ctx, 'rgba(5,8,36,0.3)');
}

// ---------------------------------------------------------------- village
function drawVillage(ctx, v, seed, t) {
  rect(ctx, 0, 0, W, H, grad(ctx, 0, 0, 0, 340, [[0, '#8fd0e8'], [0.55, '#cfe8d8'], [1, '#ffe3b3']]));
  circ(ctx, 528, 72, 34, '#ffd166'); circ(ctx, 528, 72, 25, '#ffe29a');
  cloud(ctx, 150, 62, 0.9, '#ffffff', 0.95);
  cloud(ctx, 390, 44, 0.7, '#fff6e8', 0.9);
  // Birds, one missing on the right.
  gull(ctx, 66, 112, 0.9, '#41627f'); gull(ctx, 168, 66, 0.75, '#41627f');
  gull(ctx, 250, 104, 0.65, '#5a7d99');
  if (!v) gull(ctx, 112, 84, 1.1, '#2c4a66');
  // Rolling hills in autumn colours
  poly(ctx, [[0, 330], [0, 252], [150, 206], [330, 248], [480, 212], [600, 258], [600, 340]], '#c97b4a');
  poly(ctx, [[0, 360], [0, 292], [190, 252], [400, 292], [600, 262], [600, 380]], '#a8b45a');
  for (const [tx, ty, ts, tc] of [[52, 282, 0.8, ['#e8873a', '#d9772e', '#f5a65b']], [540, 276, 0.9, ['#c94f38', '#e8873a', '#d9772e']], [448, 258, 0.65, ['#e8b13a', '#d9772e', '#f5c65b']]]) {
    roundTree(ctx, tx, ty, ts, tc);
  }
  rect(ctx, 0, 356, W, 184, grad(ctx, 0, 356, 0, 540, [[0, '#8fae4e'], [1, '#5f8438']]));
  poly(ctx, [[240, 540], [292, 420], [330, 420], [410, 540]], '#e8c98a');
  for (const p of seededPoints(seed + 61, 34, W, 150, 10)) {
    ell(ctx, p.x, 390 + p.y, 7, 3.4, ['#e8873a', '#d9772e', '#f5c65b', '#c94f38'][Math.floor(p.phase) % 4]);
  }
  // Clock tower. Hands point to different times.
  rr(ctx, 282, 176, 56, 196, 5, '#f2e6cf');
  rect(ctx, 282, 176, 56, 14, '#d9c8a8');
  tri(ctx, 272, 180, 348, 180, 310, 104, '#7a4a8c');
  circ(ctx, 310, 100, 6, '#ffd166');
  circ(ctx, 310, 150, 27, '#fff7e8');
  ring(ctx, 310, 150, 27, '#7a4a8c', 5);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    circ(ctx, 310 + Math.cos(a) * 20, 150 + Math.sin(a) * 20, 2.2, '#7a4a8c');
  }
  if (!v) {
    line(ctx, 310, 150, 310, 132, '#2c2a4f', 4);
    line(ctx, 310, 150, 324, 158, '#2c2a4f', 4);
  } else {
    line(ctx, 310, 150, 296, 140, '#2c2a4f', 4);
    line(ctx, 310, 150, 310, 168, '#2c2a4f', 4);
  }
  circ(ctx, 310, 150, 4, '#e4572e');
  rr(ctx, 298, 238, 24, 34, 10, '#bfe9ff');
  rr(ctx, 296, 326, 28, 46, 12, '#6b4226');
  // Cottages. One roof, one window and the centre door all change.
  const cottage = (x, y, w, wall, roof, doorColour, litWindow) => {
    rr(ctx, x, y, w, 92, 5, wall);
    tri(ctx, x - 10, y + 4, x + w + 10, y + 4, x + w / 2, y - 48, roof);
    rr(ctx, x + w - 26, y - 40, 15, 30, 3, '#b08968');
    rr(ctx, x + 12, y + 18, 22, 26, 3, litWindow ? '#ffd166' : '#33506e');
    line(ctx, x + 23, y + 18, x + 23, y + 44, '#8a6a3a', 2.5);
    rr(ctx, x + w - 38, y + 18, 22, 26, 3, '#bfe9ff');
    rr(ctx, x + w / 2 - 14, y + 42, 28, 50, 11, doorColour);
    circ(ctx, x + w / 2 + 7, y + 68, 3.4, '#ffd166');
    for (let i = 0; i < 4; i += 1) flower(ctx, x + 14 + i * (w - 28) / 3, y + 98, 0.62, ['#ff8fab', '#ffd166', '#c77dff', '#ff6b5e'][i]);
  };
  cottage(128, 262, 118, '#fff1d6', v ? '#19b8a6' : '#c94f38', '#7a4a2b', true);
  cottage(368, 276, 116, '#ffe3ec', '#7a4a8c', '#33506e', !v);
  cottage(258, 356, 104, '#e3f6f0', '#d9772e', v ? '#e4572e' : '#2f6fb8', true);
  // Chimney smoke only on the right.
  if (v) {
    for (let i = 0; i < 5; i += 1) {
      circ(ctx, 464 + i * 6, 224 - i * 24, 10 + i * 4, `rgba(255,255,255,${0.88 - i * 0.15})`);
    }
  }
  // Big round tree. Leaves turn green on the right.
  roundTree(ctx, 84, 380, 1.25, v ? ['#3f9e4d', '#2e7d5b', '#57b368'] : ['#e8873a', '#c94f38', '#f5a65b']);
  roundTree(ctx, 532, 392, 1.05, ['#e8b13a', '#d9772e', '#f5c65b']);
  for (let i = 0; i < 9; i += 1) {
    const lx = 40 + ((seed * 37 + i * 67) % 520);
    const ly = 300 + ((i * 53 + Math.floor(t * 14)) % 190);
    ell(ctx, lx + Math.sin(t * 2 + i) * 8, ly, 6, 3.6, ['#e8873a', '#f5c65b', '#c94f38'][i % 3], i);
  }
  // Fence
  for (let i = 0; i < 9; i += 1) {
    const fx = 176 + i * 30;
    rr(ctx, fx, 470, 9, 42, 3, '#a06a3c');
    tri(ctx, fx, 472, fx + 9, 472, fx + 4.5, 460, '#a06a3c');
  }
  line(ctx, 172, 484, 428, 484, '#8a5a34', 6);
  line(ctx, 172, 500, 428, 500, '#8a5a34', 6);
  if (v) {
    flower(ctx, 218, 522, 1, '#ff6b9d'); flower(ctx, 244, 526, 0.9, '#ffd166');
    flower(ctx, 268, 520, 1, '#c77dff');
  }
  // Apple cart. Apples turn green on the right.
  rr(ctx, 62, 438, 132, 40, 7, '#8a5a34');
  for (let i = 0; i < 5; i += 1) line(ctx, 74 + i * 26, 438, 74 + i * 26, 478, '#6b4226', 4);
  const apples = v ? ['#7ac74f', '#57b368', '#a8d45a'] : ['#e4572e', '#ff6b5e', '#c73e33'];
  [[86, 432], [112, 426], [138, 432], [164, 428], [99, 412], [126, 408], [152, 414]].forEach(([ax, ay], i) => {
    circ(ctx, ax, ay, 14, apples[i % 3]);
    line(ctx, ax, ay - 13, ax + 3, ay - 20, '#5b3a29', 3);
    ell(ctx, ax - 5, ay - 5, 4.4, 2.6, 'rgba(255,255,255,0.55)', -0.6);
  });
  circ(ctx, 92, 492, 19, '#5b3a29'); circ(ctx, 92, 492, 8, '#e8c98a');
  circ(ctx, 168, 492, 19, '#5b3a29'); circ(ctx, 168, 492, 8, '#e8c98a');
  line(ctx, 194, 462, 232, 486, '#6b4226', 7);
  // Pumpkins: two on the left, four stacked on the right.
  const pumpkin = (px, py, s) => {
    ell(ctx, px, py, 27 * s, 21 * s, '#e8873a');
    ell(ctx, px, py, 15 * s, 21 * s, '#f09a4d');
    ell(ctx, px, py, 6 * s, 21 * s, '#e8873a');
    rr(ctx, px - 4 * s, py - 30 * s, 8 * s, 12 * s, 3 * s, '#2e7d5b');
  };
  pumpkin(452, 478, 1.1);
  pumpkin(502, 486, 0.9);
  if (v) { pumpkin(476, 440, 0.85); pumpkin(476, 406, 0.62); }
  cat(ctx, 392, 502, 0.9, '#2e2a4f');
  vignette(ctx, 'rgba(80,40,10,0.16)');
}

const PAINTERS = {
  harbor: drawHarbor,
  market: drawMarket,
  reef: drawReef,
  camp: drawCamp,
  observatory: drawObservatory,
  village: drawVillage,
};

export function drawScene(ctx, levelId, variant, seed, t) {
  const painter = PAINTERS[levelId] || drawHarbor;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  painter(ctx, variant, seed, t);
  ctx.restore();
}
