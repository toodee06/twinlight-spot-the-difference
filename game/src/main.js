// Twinlight entry point: canvas setup, the frame loop, and wiring between
// input, the pure engine, sound and the renderer.

import { PICTURE, STAGE } from './config.js';
import {
  createCampaign, markAt, startLevel, tick, useHint,
} from './engine.js';
import { LEVELS } from './scenes.js';
import { draw } from './render.js';
import { menuCards, overlayButtons, playButtons } from './ui.js';
import { buttonAt, clampToPicture, pictureAt, pictureOrigin } from './input.js';
import { setSoundOn, sounds, unlockAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 7;
const campaign = createCampaign();

const view = {
  campaign,
  seed,
  t: 0,
  now: 0,
  mouse: { x: -400, y: -400, inside: null },
  crosshair: { side: 0, x: 300, y: 270, visible: false },
  effects: [],
  hintDiff: null,
  hintUntil: 0,
  shake: 0,
  message: '',
  messageUntil: 0,
};

let frozen = false;
const shot = params.get('shot');
if (shot) {
  const staged = applyShot(campaign, shot);
  if (staged) {
    frozen = staged.frozen;
    view.t = 1.35;
    if (staged.hintDiff) {
      view.hintDiff = staged.hintDiff;
      view.hintUntil = Number.POSITIVE_INFINITY;
    }
    if (staged.mouse) {
      const origin = pictureOrigin(staged.mouse.side);
      view.mouse = {
        x: origin.x + staged.mouse.localX,
        y: origin.y + staged.mouse.localY,
        inside: staged.mouse,
      };
    }
  }
}

function announce(message) {
  if (status) status.textContent = message;
  view.message = message;
  view.messageUntil = view.now + 3200;
}

function addEffect(type, x, y, label = '') {
  view.effects.push({ type, x, y, label, born: view.now, life: type === 'points' ? 1100 : 700 });
}

function beginLevel(index) {
  startLevel(campaign, index);
  view.effects = [];
  view.hintDiff = null;
  view.crosshair = { side: 0, x: 300, y: 270, visible: false };
  const level = campaign.level;
  announce(`${level.spec.name}. Find ${level.spec.differences.length} differences.`);
}

function handleMark(localX, localY, stageX, stageY) {
  const before = campaign.screen;
  const result = markAt(campaign, localX, localY);
  if (result.type === 'found') {
    sounds.found(result.streak);
    for (const side of [0, 1]) {
      const origin = pictureOrigin(side);
      addEffect('burst', origin.x + result.diff.x, origin.y + result.diff.y);
    }
    addEffect('points', stageX, stageY - 30, `+${result.points}`);
    const left = campaign.level.spec.differences.length - campaign.level.found.length;
    announce(left > 0
      ? `Found: ${result.diff.label}. ${left} still hiding.`
      : `Found: ${result.diff.label}. That was the last one.`);
    if (before === 'playing' && campaign.screen !== 'playing') sounds.complete();
  } else if (result.type === 'wrong') {
    sounds.wrong();
    view.shake = 9;
    addEffect('wrong', stageX, stageY);
    announce('Not a difference. That costs 25 points and 5 seconds.');
  } else if (result.type === 'already') {
    announce(`Already found: ${result.diff.label}.`);
  }
  return result;
}

function handleHint() {
  const pick = useHint(campaign);
  if (pick) {
    sounds.hint();
    view.hintDiff = pick;
    view.hintUntil = view.now + 2600;
    announce('Hint: watch the golden rings on both pictures.');
  } else if (campaign.level && campaign.level.hintsLeft <= 0) {
    announce('No hints left in this scene.');
  }
}

function handleButton(id) {
  sounds.click();
  if (id === 'hint') handleHint();
  else if (id === 'loupe') {
    campaign.magnifierOn = !campaign.magnifierOn;
    announce(campaign.magnifierOn ? 'Magnifier on.' : 'Magnifier off.');
  } else if (id === 'pause') {
    if (campaign.screen === 'playing') campaign.screen = 'paused';
  } else if (id === 'resume') campaign.screen = 'playing';
  else if (id === 'help') {
    view.returnScreen = campaign.screen === 'menu' ? 'menu' : 'playing';
    campaign.screen = 'help';
  } else if (id === 'closeHelp') {
    campaign.screen = view.returnScreen === 'menu' ? 'menu' : 'playing';
    if (!campaign.level) campaign.screen = 'menu';
  } else if (id === 'sound') {
    campaign.soundOn = !campaign.soundOn;
    setSoundOn(campaign.soundOn);
    announce(campaign.soundOn ? 'Sound on.' : 'Sound off.');
  } else if (id === 'restart' || id === 'replay') beginLevel(campaign.levelIndex);
  else if (id === 'menu') campaign.screen = 'menu';
  else if (id === 'next') {
    const level = campaign.level;
    if (level.timedOut || campaign.levelIndex >= LEVELS.length - 1) {
      beginLevel(level.timedOut ? campaign.levelIndex : 0);
    } else {
      beginLevel(campaign.levelIndex + 1);
    }
  }
}

function stagePoint(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / STAGE.width, rect.height / STAGE.height);
  const offsetX = (rect.width - STAGE.width * scale) / 2;
  const offsetY = (rect.height - STAGE.height * scale) / 2;
  return {
    x: (event.clientX - rect.left - offsetX) / scale,
    y: (event.clientY - rect.top - offsetY) / scale,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const point = stagePoint(event);
  view.mouse = { x: point.x, y: point.y, inside: pictureAt(point.x, point.y) };
});

canvas.addEventListener('pointerdown', (event) => {
  unlockAudio();
  const point = stagePoint(event);
  view.mouse = { x: point.x, y: point.y, inside: pictureAt(point.x, point.y) };
  if (campaign.screen === 'menu') {
    const card = buttonAt(menuCards(), point.x, point.y);
    if (card && card.index < campaign.unlocked) {
      sounds.click();
      beginLevel(card.index);
    } else if (card) {
      announce('That scene is still locked.');
    }
    return;
  }
  if (campaign.screen === 'paused' || campaign.screen === 'help'
    || campaign.screen === 'levelComplete' || campaign.screen === 'campaignComplete') {
    const button = buttonAt(overlayButtons(campaign.screen), point.x, point.y);
    if (button) handleButton(button.id);
    return;
  }
  const button = buttonAt(playButtons(), point.x, point.y);
  if (button) {
    handleButton(button.id);
    return;
  }
  const inside = pictureAt(point.x, point.y);
  if (inside) {
    view.crosshair.visible = false;
    handleMark(inside.localX, inside.localY, point.x, point.y);
  }
});

window.addEventListener('keydown', (event) => {
  unlockAudio();
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(key)) {
    event.preventDefault();
  }
  if (key === 'escape' || key === 'p') {
    if (campaign.screen === 'playing') campaign.screen = 'paused';
    else if (campaign.screen === 'paused') campaign.screen = 'playing';
    else if (campaign.screen === 'help') handleButton('closeHelp');
    return;
  }
  if (key === 'm') { handleButton('sound'); return; }
  if (campaign.screen === 'menu') {
    const number = Number(key);
    if (number >= 1 && number <= LEVELS.length && number - 1 < campaign.unlocked) {
      beginLevel(number - 1);
    }
    return;
  }
  if (campaign.screen !== 'playing') {
    if (key === 'enter' || key === ' ') {
      if (campaign.screen === 'paused') handleButton('resume');
      else if (campaign.screen === 'help') handleButton('closeHelp');
      else handleButton('next');
    }
    return;
  }
  const step = event.shiftKey ? 42 : 18;
  const moves = {
    arrowleft: [-step, 0], a: [-step, 0],
    arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step],
    arrowdown: [0, step], s: [0, step],
  };
  if (moves[key]) {
    view.crosshair.visible = true;
    const next = clampToPicture({
      x: view.crosshair.x + moves[key][0],
      y: view.crosshair.y + moves[key][1],
    });
    view.crosshair.x = next.x;
    view.crosshair.y = next.y;
  } else if (key === 'tab') {
    view.crosshair.visible = true;
    view.crosshair.side = view.crosshair.side === 0 ? 1 : 0;
    announce(view.crosshair.side === 0 ? 'Crosshair on the first picture.' : 'Crosshair on the twin picture.');
  } else if (key === 'enter' || key === ' ') {
    view.crosshair.visible = true;
    const origin = pictureOrigin(view.crosshair.side);
    handleMark(
      view.crosshair.x, view.crosshair.y,
      origin.x + view.crosshair.x, origin.y + view.crosshair.y,
    );
  } else if (key === 'h') handleHint();
  else if (key === 'z') handleButton('loupe');
  else if (key === 'r') beginLevel(campaign.levelIndex);
});

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

let lastTime = performance.now();
let lastWholeSecond = null;
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  view.now = now;
  if (!frozen) {
    view.t += dt;
    if (campaign.screen === 'playing') {
      tick(campaign, dt);
      const whole = Math.ceil(campaign.level.timeLeft);
      if (whole !== lastWholeSecond) {
        lastWholeSecond = whole;
        if (whole <= 10 && whole > 0) sounds.tick();
        if (campaign.level.timedOut) announce('Out of time. The remaining differences stay hidden for now.');
      }
    }
  }
  view.effects = view.effects.filter((effect) => now - effect.born < effect.life);
  view.shake = Math.max(0, view.shake - dt * 26);
  if (view.message && now > view.messageUntil) view.message = '';

  const scale = Math.min(canvas.width / STAGE.width, canvas.height / STAGE.height);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#10173d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(
    scale, 0, 0, scale,
    (canvas.width - STAGE.width * scale) / 2,
    (canvas.height - STAGE.height * scale) / 2,
  );
  draw(ctx, view);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small hook for automated smoke tests. It exposes state and the same mark
// path a click uses, nothing more.
window.__twinlight = {
  campaign,
  view,
  beginLevel,
  mark(localX, localY, side = 0) {
    const origin = pictureOrigin(side);
    return handleMark(localX, localY, origin.x + localX, origin.y + localY);
  },
  hint: handleHint,
  picture: PICTURE,
};
