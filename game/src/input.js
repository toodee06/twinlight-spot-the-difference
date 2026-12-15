// Pointer and keyboard geometry. The stage is a fixed 1280 by 800 logical
// area; main.js converts real mouse positions into that space before asking
// anything here, so these helpers stay simple and testable.

import { PICTURE } from './config.js';

export function pictureAt(x, y) {
  if (y < PICTURE.top || y > PICTURE.top + PICTURE.height) return null;
  if (x >= PICTURE.leftX && x <= PICTURE.leftX + PICTURE.width) {
    return { side: 0, localX: x - PICTURE.leftX, localY: y - PICTURE.top };
  }
  if (x >= PICTURE.rightX && x <= PICTURE.rightX + PICTURE.width) {
    return { side: 1, localX: x - PICTURE.rightX, localY: y - PICTURE.top };
  }
  return null;
}

export function pictureOrigin(side) {
  return { x: side === 0 ? PICTURE.leftX : PICTURE.rightX, y: PICTURE.top };
}

export function clampToPicture(point) {
  return {
    x: Math.max(14, Math.min(PICTURE.width - 14, point.x)),
    y: Math.max(14, Math.min(PICTURE.height - 14, point.y)),
  };
}

export function buttonAt(buttons, x, y) {
  return buttons.find(
    (b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h,
  ) || null;
}

export const KEY_HELP = [
  ['Mouse click', 'Mark a difference in either picture'],
  ['Arrow keys or WASD', 'Move the crosshair'],
  ['Enter or Space', 'Mark at the crosshair'],
  ['Tab', 'Switch the crosshair to the other picture'],
  ['H', 'Use a hint'],
  ['Z', 'Toggle the magnifier loupe'],
  ['M', 'Sound on or off'],
  ['Esc or P', 'Pause, or close this help'],
  ['R', 'Restart the level'],
];
