// Screenshot staging. A ?shot= name drops the game into a real mid level
// moment with some differences already ringed and several still hiding, so
// the cover shows exactly what playing feels like. Nothing here is faked:
// the found rings, counter, score and timer all come from live game state.

import { startLevel } from './engine.js';
import { LEVELS } from './scenes.js';

const STAGING = {
  cover: {
    level: 'market',
    found: ['moon', 'sign', 'fruit', 'hat'],
    score: 485, timeLeft: 196, streak: 4, hintsLeft: 3, mistakes: 1,
    mouse: null, hint: null,
  },
  harbor: {
    level: 'harbor',
    found: ['sun', 'sail', 'buoy'],
    score: 340, timeLeft: 178, streak: 3, hintsLeft: 2, hintsUsed: 1, mistakes: 0,
    mouse: null, hint: 'lamp',
  },
  reef: {
    level: 'reef',
    found: ['fish-school', 'turtle', 'chest', 'starfish'],
    score: 520, timeLeft: 204, streak: 4, hintsLeft: 3, mistakes: 1,
    // Loupe hovering over the octopus in the twin picture.
    mouse: { side: 1, localX: 486, localY: 398 },
    hint: null,
  },
  village: {
    level: 'village',
    found: ['clock', 'tree', 'door', 'apples', 'pumpkins'],
    score: 690, timeLeft: 238, streak: 5, hintsLeft: 2, hintsUsed: 1, mistakes: 1,
    mouse: null, hint: null,
  },
};

export function applyShot(campaign, name) {
  const staging = STAGING[name];
  if (!staging) return null;
  const index = LEVELS.findIndex((level) => level.id === staging.level);
  campaign.unlocked = LEVELS.length;
  campaign.totalScore = staging.score + index * 420;
  const level = startLevel(campaign, index);
  level.found = [...staging.found];
  level.score = staging.score;
  level.timeLeft = staging.timeLeft;
  level.elapsed = level.spec.seconds - staging.timeLeft;
  level.streak = staging.streak;
  level.bestStreak = staging.streak;
  level.hintsLeft = staging.hintsLeft;
  level.hintsUsed = staging.hintsUsed || 0;
  level.mistakes = staging.mistakes;
  const hintDiff = staging.hint
    ? level.spec.differences.find((diff) => diff.id === staging.hint)
    : null;
  return { mouse: staging.mouse, hintDiff, frozen: true };
}
