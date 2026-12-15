// The renderer. It paints the two pictures into offscreen canvases first, so
// the magnifier loupe can crop a true zoom of the same art, then layers the
// markers, counter, controls and overlays on top.

import { COLOURS, DISPLAY_FONT, PICTURE, STAGE } from './config.js';
import { counterText, formatTime } from './engine.js';
import { LEVELS } from './scenes.js';
import { drawScene } from './art.js';
import { pictureOrigin } from './input.js';
import { KEY_HELP } from './input.js';
import { drawButton, menuCards, overlayButtons, panel, pill, playButtons, starRow, text } from './ui.js';

let offscreens = null;
function getOffscreens() {
  if (!offscreens && typeof document !== 'undefined') {
    offscreens = [0, 1].map(() => {
      const canvas = document.createElement('canvas');
      canvas.width = PICTURE.width;
      canvas.height = PICTURE.height;
      return canvas;
    });
  }
  return offscreens;
}

function backdrop(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, STAGE.width, STAGE.height);
  g.addColorStop(0, '#141b3d');
  g.addColorStop(0.55, '#1d2650');
  g.addColorStop(1, '#2a2350');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  // Two soft twin glows behind the pictures, echoing the name.
  for (const [cx, colour] of [[328, 'rgba(255,201,77,0.13)'], [952, 'rgba(25,184,166,0.13)']]) {
    const glow = ctx.createRadialGradient(cx, 382, 40, cx, 382, 430);
    glow.addColorStop(0, colour);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  }
  ctx.save();
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 46; i += 1) {
    const x = (i * 173) % STAGE.width;
    const y = (i * 97) % STAGE.height;
    const twinkle = 0.6 + 0.4 * Math.sin(t * 1.7 + i * 2.3);
    ctx.beginPath();
    ctx.arc(x, y, 1.5 * twinkle, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe9bd';
    ctx.fill();
  }
  ctx.restore();
}

function marker(ctx, x, y, t, index) {
  const pulse = 1 + Math.sin(t * 3 + index) * 0.05;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.arc(x, y, 34 * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 34 * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = COLOURS.teal; ctx.lineWidth = 4; ctx.stroke();
  ctx.restore();
  // Check badge at the top right of the ring.
  const bx = x + 25;
  const by = y - 25;
  ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
  ctx.fillStyle = COLOURS.teal; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 6, by);
  ctx.lineTo(bx - 1.5, by + 5);
  ctx.lineTo(bx + 7, by - 5);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.stroke();
}

function drawPictures(ctx, view) {
  const { campaign, seed, t } = view;
  const level = campaign.level;
  const screens = getOffscreens();
  for (const side of [0, 1]) {
    const origin = pictureOrigin(side);
    if (screens) {
      const offCtx = screens[side].getContext('2d');
      offCtx.clearRect(0, 0, PICTURE.width, PICTURE.height);
      drawScene(offCtx, level.spec.id, side, seed, t);
    }
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.beginPath();
    ctx.roundRect(origin.x, origin.y, PICTURE.width, PICTURE.height, 20);
    ctx.fillStyle = '#0e1430';
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(origin.x, origin.y, PICTURE.width, PICTURE.height, 20);
    ctx.clip();
    if (screens) ctx.drawImage(screens[side], origin.x, origin.y);
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(origin.x, origin.y, PICTURE.width, PICTURE.height, 20);
    ctx.strokeStyle = side === 0 ? 'rgba(255,201,77,0.75)' : 'rgba(25,184,166,0.8)';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Picture tag
    const label = side === 0 ? 'FIRST PICTURE' : 'TWIN PICTURE';
    pill(ctx, origin.x + 14, origin.y + 12, 148, 30, 'rgba(14,20,48,0.72)');
    text(ctx, label, origin.x + 88, origin.y + 28, 14, COLOURS.paper, 'center', 800);
  }
  // Found markers ring both pictures.
  level.spec.differences.forEach((diff, index) => {
    if (!level.found.includes(diff.id)) return;
    for (const side of [0, 1]) {
      const origin = pictureOrigin(side);
      marker(ctx, origin.x + diff.x, origin.y + diff.y, t, index);
    }
  });
  // Hint pulse
  if (view.hintDiff && view.hintUntil > view.now) {
    const age = Number.isFinite(view.hintUntil)
      ? 1 - (view.hintUntil - view.now) / 2600
      : 0.35;
    for (const side of [0, 1]) {
      const origin = pictureOrigin(side);
      const x = origin.x + view.hintDiff.x;
      const y = origin.y + view.hintDiff.y;
      for (let ringIndex = 0; ringIndex < 2; ringIndex += 1) {
        const phase = (age * 2 + ringIndex * 0.5) % 1;
        ctx.beginPath();
        ctx.arc(x, y, 20 + phase * 46, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,201,77,${0.95 - phase * 0.8})`;
        ctx.lineWidth = 5;
        ctx.setLineDash([10, 8]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fillStyle = COLOURS.gold; ctx.fill();
    }
  }
  // Effects: wrong crosses, floating points, found bursts.
  for (const effect of view.effects) {
    const age = (view.now - effect.born) / effect.life;
    if (age < 0 || age > 1) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    if (effect.type === 'wrong') {
      const s = 17;
      ctx.strokeStyle = COLOURS.coral;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(effect.x - s, effect.y - s); ctx.lineTo(effect.x + s, effect.y + s);
      ctx.moveTo(effect.x + s, effect.y - s); ctx.lineTo(effect.x - s, effect.y + s);
      ctx.stroke();
    } else if (effect.type === 'points') {
      text(ctx, effect.label, effect.x, effect.y - age * 46, 26, COLOURS.gold, 'center', 900);
    } else if (effect.type === 'burst') {
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * Math.PI * 2;
        const dist = 18 + age * 52;
        ctx.beginPath();
        ctx.arc(effect.x + Math.cos(a) * dist, effect.y + Math.sin(a) * dist, 4.5 - age * 2, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 ? COLOURS.gold : COLOURS.teal;
        ctx.fill();
      }
    }
    ctx.restore();
  }
  // Keyboard crosshair
  if (view.crosshair.visible && campaign.screen === 'playing') {
    const origin = pictureOrigin(view.crosshair.side);
    const x = origin.x + view.crosshair.x;
    const y = origin.y + view.crosshair.y;
    ctx.save();
    ctx.strokeStyle = COLOURS.gold;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 34, y); ctx.lineTo(x - 12, y);
    ctx.moveTo(x + 12, y); ctx.lineTo(x + 34, y);
    ctx.moveTo(x, y - 34); ctx.lineTo(x, y - 12);
    ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 34);
    ctx.stroke();
    ctx.restore();
  }
  // Magnifier loupe over the mouse.
  if (campaign.magnifierOn && view.mouse.inside && campaign.screen === 'playing' && screens) {
    const { side, localX, localY } = view.mouse.inside;
    const radius = 96;
    const sourceSize = 104;
    const sx = Math.max(0, Math.min(PICTURE.width - sourceSize, localX - sourceSize / 2));
    const sy = Math.max(0, Math.min(PICTURE.height - sourceSize, localY - sourceSize / 2));
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 22;
    ctx.beginPath(); ctx.arc(view.mouse.x, view.mouse.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#0e1430'; ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.arc(view.mouse.x, view.mouse.y, radius, 0, Math.PI * 2); ctx.clip();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(
      screens[side], sx, sy, sourceSize, sourceSize,
      view.mouse.x - radius, view.mouse.y - radius, radius * 2, radius * 2,
    );
    ctx.restore();
    ctx.beginPath(); ctx.arc(view.mouse.x, view.mouse.y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = COLOURS.gold; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(view.mouse.x, view.mouse.y, radius - 7, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.stroke();
    // Handle
    ctx.beginPath();
    ctx.moveTo(view.mouse.x + radius * 0.72, view.mouse.y + radius * 0.72);
    ctx.lineTo(view.mouse.x + radius * 1.08, view.mouse.y + radius * 1.08);
    ctx.strokeStyle = COLOURS.gold; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.stroke();
    pill(ctx, view.mouse.x - 52, view.mouse.y - radius - 34, 104, 28, 'rgba(14,20,48,0.85)');
    text(ctx, 'MAGNIFIER', view.mouse.x, view.mouse.y - radius - 19, 13, COLOURS.gold, 'center', 800);
  }
}

function drawHud(ctx, view) {
  const { campaign } = view;
  const level = campaign.level;
  panel(ctx, 28, 16, 1224, 84, 20);
  text(ctx, 'Twinlight', 52, 44, 34, COLOURS.paper, 'left', 700, DISPLAY_FONT);
  text(ctx, level.spec.place, 54, 76, 16, level.spec.accent, 'left', 700);
  text(ctx, level.spec.name, 266, 44, 21, COLOURS.paper, 'left', 800);
  text(ctx, 'Click either picture to mark one', 266, 74, 15, COLOURS.muted, 'left', 500);
  // The counter is the heart of the game, so it gets the biggest pill.
  pill(ctx, 512, 30, 330, 56, COLOURS.gold);
  text(ctx, counterText(level), 677, 59, 27, COLOURS.ink, 'center', 900);
  const stats = [
    ['SCORE', String(level.score)],
    ['TIME', formatTime(level.timeLeft)],
    ['STREAK', level.streak > 1 ? `x${level.streak}` : '—'],
    ['HINTS', String(level.hintsLeft)],
  ];
  stats.forEach(([label, value], i) => {
    const x = 866 + i * 94;
    const urgent = label === 'TIME' && level.timeLeft <= 30 && !level.finished;
    text(ctx, label, x + 42, 40, 13, COLOURS.muted, 'center', 800);
    text(ctx, value, x + 42, 70, 27, urgent ? COLOURS.coral : COLOURS.paper, 'center', 900);
  });
}

function drawBottomBar(ctx, view) {
  const { campaign } = view;
  const level = campaign.level;
  panel(ctx, 28, 664, 1224, 58, 18);
  text(ctx, 'Found', 52, 694, 16, COLOURS.muted, 'left', 800);
  level.spec.differences.forEach((diff, i) => {
    const x = 112 + i * 14.5;
    const found = level.found.includes(diff.id);
    ctx.beginPath(); ctx.arc(x, 693, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = found ? COLOURS.teal : 'rgba(255,247,232,0.18)';
    ctx.fill();
    if (found) {
      ctx.beginPath();
      ctx.moveTo(x - 3, 693); ctx.lineTo(x - 0.5, 696); ctx.lineTo(x + 3.5, 690);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke();
    }
  });
  const labels = {
    hint: `Hint (${level.hintsLeft})`,
    loupe: campaign.magnifierOn ? 'Loupe on' : 'Loupe off',
    pause: 'Pause',
    help: 'Help',
    sound: campaign.soundOn ? 'Sound on' : 'Muted',
    restart: 'Restart',
    menu: 'Levels',
  };
  for (const button of playButtons()) {
    drawButton(ctx, button, labels[button.id], {
      active: button.id === 'loupe' && campaign.magnifierOn,
      disabled: button.id === 'hint' && level.hintsLeft <= 0,
    });
  }
  text(
    ctx,
    view.message || 'A wrong click costs 25 points and 5 seconds. A hint costs 40 points. Keyboard: arrows move, Enter marks, Tab switches picture, H hints, Z loupe, M mute.',
    640, 748, 16, view.message ? COLOURS.gold : COLOURS.muted, 'center', view.message ? 800 : 500,
  );
  text(ctx, `Total score ${campaign.totalScore} · Stars ${campaign.stars.reduce((a, b) => a + b, 0)} of 18`,
    640, 776, 15, 'rgba(139,147,184,0.85)', 'center', 600);
}

function drawMenu(ctx, view) {
  const { campaign, seed, t } = view;
  text(ctx, 'Twinlight', 640, 66, 64, COLOURS.paper, 'center', 700, DISPLAY_FONT);
  text(ctx, 'Spot the difference', 640, 112, 30, COLOURS.gold, 'center', 800);
  text(ctx, 'Six hand painted scenes, each shown twice. One twin is hiding small changes. Find them all before the clock runs out.',
    640, 150, 18, COLOURS.muted, 'center', 500);
  text(ctx, `Total score ${campaign.totalScore} · Stars ${campaign.stars.reduce((a, b) => a + b, 0)} of 18`,
    640, 178, 16, COLOURS.paper, 'center', 700);
  for (const card of menuCards()) {
    const level = LEVELS[card.index];
    const locked = card.index >= campaign.unlocked;
    panel(ctx, card.x, card.y, card.w, card.h, 20, COLOURS.panel);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(card.x + 12, card.y + 12, card.w - 24, 132, 14);
    ctx.clip();
    ctx.translate(card.x + 12, card.y + 12 - 66);
    ctx.scale((card.w - 24) / PICTURE.width, (card.w - 24) / PICTURE.width);
    drawScene(ctx, level.id, 0, seed, t);
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(card.x + 12, card.y + 12, card.w - 24, 132, 14);
    ctx.strokeStyle = level.accent; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, level.name, card.x + 20, card.y + 168, 23, COLOURS.paper, 'left', 800);
    text(ctx, `${level.differences.length} differences · ${formatTime(level.seconds)}`, card.x + 20, card.y + 196, 16, level.accent, 'left', 700);
    starRow(ctx, card.x + 38, card.y + 224, campaign.stars[card.index], 13);
    text(ctx, campaign.bestScores[card.index] ? `Best ${campaign.bestScores[card.index]}` : level.blurb,
      card.x + 112, card.y + 224, 14.5, COLOURS.muted, 'left', 500);
    if (locked) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(card.x, card.y, card.w, card.h, 20);
      ctx.fillStyle = 'rgba(14,20,48,0.62)';
      ctx.fill();
      text(ctx, 'Locked', card.x + card.w / 2, card.y + 92, 30, COLOURS.paper, 'center', 900);
      text(ctx, 'Finish the level before it to open this scene', card.x + card.w / 2, card.y + 124, 16, COLOURS.muted, 'center', 600);
      ctx.restore();
    }
  }
  text(ctx, 'Click a scene to play. Mouse or keyboard both work, and the magnifier loupe follows your pointer.',
    640, 762, 17, COLOURS.muted, 'center', 500);
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(10,14,38,0.68)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
}

function drawOverlay(ctx, view) {
  const { campaign } = view;
  const level = campaign.level;
  if (campaign.screen === 'paused') {
    dim(ctx);
    panel(ctx, 440, 220, 400, 420, 24);
    text(ctx, 'Paused', 640, 292, 44, COLOURS.paper, 'center', 700, DISPLAY_FONT);
    text(ctx, counterText(level), 640, 342, 21, COLOURS.gold, 'center', 800);
    text(ctx, 'The clock is holding its breath.', 640, 378, 17, COLOURS.muted, 'center', 500);
    const labels = { resume: 'Keep looking', restart: 'Restart level', menu: 'Back to levels' };
    for (const button of overlayButtons('paused')) {
      drawButton(ctx, button, labels[button.id], { active: button.id === 'resume' });
    }
  } else if (campaign.screen === 'help') {
    dim(ctx);
    panel(ctx, 340, 92, 600, 632, 24);
    text(ctx, 'How to play', 640, 142, 40, COLOURS.paper, 'center', 700, DISPLAY_FONT);
    text(ctx, 'The twin picture hides small changes: colours, patterns,', 640, 188, 18, COLOURS.paper, 'center', 500);
    text(ctx, 'missing things and things that were never there before.', 640, 214, 18, COLOURS.paper, 'center', 500);
    text(ctx, 'Click either picture where you spot one. A ring marks both.', 640, 244, 18, COLOURS.paper, 'center', 500);
    KEY_HELP.forEach(([key, meaning], i) => {
      const y = 292 + i * 38;
      pill(ctx, 392, y - 15, 196, 30, COLOURS.panelSoft);
      text(ctx, key, 490, y + 1, 15, COLOURS.gold, 'center', 800);
      text(ctx, meaning, 606, y + 1, 16.5, COLOURS.paper, 'left', 500);
    });
    for (const button of overlayButtons('help')) drawButton(ctx, button, 'Back to the pictures', { active: true });
  } else if (campaign.screen === 'levelComplete' || campaign.screen === 'campaignComplete') {
    dim(ctx);
    panel(ctx, 370, 150, 540, 540, 26);
    const campaignDone = campaign.screen === 'campaignComplete' && !level.timedOut;
    const title = level.timedOut ? 'Out of time' : campaignDone ? 'Every twin solved' : 'Scene complete';
    text(ctx, title, 640, 214, 44, COLOURS.paper, 'center', 700, DISPLAY_FONT);
    text(ctx, level.spec.name, 640, 258, 21, level.spec.accent, 'center', 800);
    starRow(ctx, 640, 306, level.stars, 26, 'center');
    const rows = [
      ['Differences found', `${level.found.length} of ${level.spec.differences.length}`],
      ['Time left', formatTime(level.timeLeft)],
      ['Time bonus', `+${level.timeBonus}`],
      ['Wrong clicks', String(level.mistakes)],
      ['Hints used', String(level.hintsUsed)],
      ['Best streak', level.bestStreak > 1 ? `x${level.bestStreak}` : '—'],
      ['Level score', String(level.score)],
      ['Total score', String(campaign.totalScore)],
    ];
    rows.forEach(([label, value], i) => {
      const y = 352 + i * 25;
      text(ctx, label, 470, y, 17, COLOURS.muted, 'left', 600);
      text(ctx, value, 810, y, 17, COLOURS.paper, 'right', 800);
    });
    const labels = {
      next: level.timedOut ? 'Try again' : campaignDone ? 'Play again' : 'Next scene',
      replay: 'Replay',
      menu: 'Back to levels',
    };
    for (const button of overlayButtons(campaign.screen)) {
      drawButton(ctx, button, labels[button.id], { active: button.id === 'next' });
    }
  }
}

export function draw(ctx, view) {
  ctx.save();
  if (view.shake > 0.2) {
    const dx = Math.sin(view.now * 0.09) * view.shake;
    const dy = Math.cos(view.now * 0.11) * view.shake * 0.7;
    ctx.translate(dx, dy);
  }
  backdrop(ctx, view.t);
  if (view.campaign.screen === 'menu') {
    drawMenu(ctx, view);
  } else {
    drawHud(ctx, view);
    drawPictures(ctx, view);
    drawBottomBar(ctx, view);
    drawOverlay(ctx, view);
  }
  ctx.restore();
}
