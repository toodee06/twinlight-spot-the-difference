// Pure game rules. Nothing here touches the canvas, the clock on the wall, or
// the browser, which is what lets tools/simulate.mjs play whole levels in Node.

import { PICTURE, RULES } from './config.js';
import { LEVELS } from './scenes.js';

export function createCampaign() {
  return {
    screen: 'menu',
    levelIndex: 0,
    totalScore: 0,
    stars: LEVELS.map(() => 0),
    bestScores: LEVELS.map(() => 0),
    unlocked: 1,
    soundOn: true,
    magnifierOn: true,
    level: null,
  };
}

export function startLevel(campaign, levelIndex) {
  const index = Math.max(0, Math.min(LEVELS.length - 1, levelIndex));
  const spec = LEVELS[index];
  campaign.levelIndex = index;
  campaign.screen = 'playing';
  campaign.level = {
    spec,
    found: [],
    score: 0,
    mistakes: 0,
    streak: 0,
    bestStreak: 0,
    hintsLeft: RULES.hintsPerLevel,
    hintsUsed: 0,
    timeLeft: spec.seconds,
    elapsed: 0,
    finished: false,
    timedOut: false,
    stars: 0,
    timeBonus: 0,
    lastEvent: null,
  };
  return campaign.level;
}

export function remaining(level) {
  return level.spec.differences.filter((diff) => !level.found.includes(diff.id));
}

export function counterText(level) {
  const total = level.spec.differences.length;
  const found = level.found.length;
  return `${found} of ${total} found · ${total - found} remain`;
}

export function starRating(level) {
  if (!level.finished || level.timedOut) return 0;
  let stars = 3;
  if (level.mistakes >= 3 || level.hintsUsed >= 2) stars = 2;
  if (level.mistakes >= 6 || level.hintsUsed >= 3) stars = 1;
  if (level.elapsed > level.spec.seconds * 0.85 && stars > 1) stars -= 1;
  return Math.max(1, stars);
}

function finishLevel(campaign) {
  const level = campaign.level;
  level.finished = true;
  level.timeBonus = Math.round(Math.max(0, level.timeLeft)) * RULES.timeBonusPerSecond;
  level.score += level.timeBonus;
  level.stars = starRating(level);
  campaign.totalScore += level.score;
  campaign.stars[campaign.levelIndex] = Math.max(
    campaign.stars[campaign.levelIndex],
    level.stars,
  );
  campaign.bestScores[campaign.levelIndex] = Math.max(
    campaign.bestScores[campaign.levelIndex],
    level.score,
  );
  campaign.unlocked = Math.max(
    campaign.unlocked,
    Math.min(LEVELS.length, campaign.levelIndex + 2),
  );
  campaign.screen = campaign.levelIndex === LEVELS.length - 1 ? 'campaignComplete' : 'levelComplete';
}

export function markAt(campaign, x, y) {
  const level = campaign.level;
  if (!level || level.finished || campaign.screen !== 'playing') {
    return { type: 'ignored' };
  }
  const hit = remaining(level).find((diff) => {
    const radius = Math.max(diff.radius, RULES.minClickRadius);
    return Math.hypot(diff.x - x, diff.y - y) <= radius;
  });
  if (hit) {
    level.found.push(hit.id);
    level.streak += 1;
    level.bestStreak = Math.max(level.bestStreak, level.streak);
    const bonus = Math.min(RULES.maxStreakBonus, (level.streak - 1) * RULES.streakStep);
    const points = RULES.basePoints + bonus;
    level.score += points;
    level.lastEvent = { type: 'found', diff: hit, points, streak: level.streak };
    if (level.found.length === level.spec.differences.length) finishLevel(campaign);
    return level.lastEvent;
  }
  const already = level.spec.differences.find(
    (diff) => level.found.includes(diff.id)
      && Math.hypot(diff.x - x, diff.y - y) <= Math.max(diff.radius, RULES.minClickRadius),
  );
  if (already) {
    level.lastEvent = { type: 'already', diff: already };
    return level.lastEvent;
  }
  level.mistakes += 1;
  level.streak = 0;
  level.score = Math.max(0, level.score - RULES.wrongScorePenalty);
  level.timeLeft = Math.max(0, level.timeLeft - RULES.wrongTimePenalty);
  level.lastEvent = { type: 'wrong', x, y };
  if (level.timeLeft <= 0) timeOut(campaign);
  return level.lastEvent;
}

export function useHint(campaign) {
  const level = campaign.level;
  if (!level || level.finished || campaign.screen !== 'playing') return null;
  if (level.hintsLeft <= 0) return null;
  const pool = remaining(level);
  if (pool.length === 0) return null;
  // Hint the difference nearest the centre of the picture. It is deterministic,
  // which keeps simulations honest, and it tends to unblock a stuck player.
  const centre = { x: PICTURE.width / 2, y: PICTURE.height / 2 };
  const pick = [...pool].sort(
    (a, b) => Math.hypot(a.x - centre.x, a.y - centre.y)
      - Math.hypot(b.x - centre.x, b.y - centre.y),
  )[0];
  level.hintsLeft -= 1;
  level.hintsUsed += 1;
  level.score = Math.max(0, level.score - RULES.hintScorePenalty);
  level.lastEvent = { type: 'hint', diff: pick };
  return pick;
}

export function tick(campaign, dt) {
  const level = campaign.level;
  if (!level || level.finished || campaign.screen !== 'playing') return;
  level.elapsed += dt;
  level.timeLeft = Math.max(0, level.timeLeft - dt);
  if (level.timeLeft <= 0) timeOut(campaign);
}

function timeOut(campaign) {
  const level = campaign.level;
  level.finished = true;
  level.timedOut = true;
  level.stars = 0;
  campaign.screen = 'levelComplete';
}

export function formatTime(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}
