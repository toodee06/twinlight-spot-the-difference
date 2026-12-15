// Shared interface pieces: panels, pills, buttons and the fixed button layout
// that both the renderer and the pointer handler read from.

import { COLOURS, FONT } from './config.js';

export function text(ctx, value, x, y, size, colour, align = 'left', weight = 600, font = FONT) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = colour;
  ctx.fillText(value, x, y);
}

export function panel(ctx, x, y, w, h, r = 18, fill = COLOURS.panel) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = COLOURS.line;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

export function pill(ctx, x, y, w, h, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function drawButton(ctx, button, label, options = {}) {
  const { active = false, disabled = false, accent = COLOURS.gold } = options;
  ctx.save();
  if (disabled) ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.roundRect(button.x, button.y, button.w, button.h, 14);
  ctx.fillStyle = active ? accent : COLOURS.panelSoft;
  ctx.fill();
  ctx.strokeStyle = active ? 'rgba(255,255,255,0.55)' : COLOURS.line;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, label, button.x + button.w / 2, button.y + button.h / 2 + 1, 17,
    active ? COLOURS.ink : COLOURS.paper, 'center', 700);
  ctx.restore();
}

// Bottom control bar. Hint carries its remaining count in the label, so the
// layout itself never moves while playing.
export function playButtons() {
  const y = 668;
  const h = 50;
  const defs = [
    ['hint', 250, 128],
    ['loupe', 388, 128],
    ['pause', 526, 110],
    ['help', 646, 110],
    ['sound', 766, 118],
    ['restart', 894, 128],
    ['menu', 1032, 110],
  ];
  return defs.map(([id, x, w]) => ({ id, x, y, w, h }));
}

export function menuCards() {
  const cards = [];
  for (let i = 0; i < 6; i += 1) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    cards.push({ id: `level-${i}`, index: i, x: 44 + col * 408, y: 196 + row * 268, w: 384, h: 248 });
  }
  return cards;
}

export function overlayButtons(screen) {
  if (screen === 'paused') {
    return [
      { id: 'resume', x: 490, y: 430, w: 300, h: 56 },
      { id: 'restart', x: 490, y: 498, w: 300, h: 56 },
      { id: 'menu', x: 490, y: 566, w: 300, h: 56 },
    ];
  }
  if (screen === 'levelComplete' || screen === 'campaignComplete') {
    return [
      { id: 'next', x: 420, y: 560, w: 210, h: 56 },
      { id: 'replay', x: 646, y: 560, w: 210, h: 56 },
      { id: 'menu', x: 532, y: 628, w: 216, h: 50 },
    ];
  }
  if (screen === 'help') {
    return [{ id: 'closeHelp', x: 530, y: 648, w: 220, h: 52 }];
  }
  return [];
}

export function starRow(ctx, x, y, earned, size = 17, align = 'left') {
  for (let i = 0; i < 3; i += 1) {
    const sx = align === 'center' ? x + (i - 1) * (size * 2 + 8) : x + i * (size * 2 + 6);
    ctx.beginPath();
    for (let p = 0; p < 10; p += 1) {
      const rad = p % 2 === 0 ? size : size * 0.46;
      const a = -Math.PI / 2 + (p * Math.PI) / 5;
      const px = sx + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      if (p === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = i < earned ? COLOURS.gold : 'rgba(255,247,232,0.22)';
    ctx.fill();
  }
}
