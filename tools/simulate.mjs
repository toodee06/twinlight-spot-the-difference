// Headless proof that every Twinlight level is fair and completable.
// Run with: node tools/simulate.mjs
// It imports the same scenes and engine the browser game uses, then plays
// each level perfectly, pokes it with wrong clicks, and checks hints,
// scoring, streaks, stars and the clock.

import { PICTURE, RULES } from '../game/src/config.js';
import { LEVELS } from '../game/src/scenes.js';
import {
  counterText, createCampaign, formatTime, markAt, remaining,
  startLevel, tick, useHint,
} from '../game/src/engine.js';

let checks = 0;
function assert(condition, message) {
  checks += 1;
  if (!condition) throw new Error(`FAILED: ${message}`);
}

assert(LEVELS.length === 6, 'there are six scenes');
const kinds = new Set();
let totalDifferences = 0;

for (const [index, spec] of LEVELS.entries()) {
  const count = spec.differences.length;
  totalDifferences += count;
  assert(count >= 7 && count <= 10, `${spec.id} has 7 to 10 differences (${count})`);
  const ids = new Set(spec.differences.map((diff) => diff.id));
  assert(ids.size === count, `${spec.id} difference ids are unique`);
  for (const diff of spec.differences) {
    kinds.add(diff.kind);
    assert(diff.x >= 30 && diff.x <= PICTURE.width - 30, `${spec.id}/${diff.id} x in bounds`);
    assert(diff.y >= 30 && diff.y <= PICTURE.height - 30, `${spec.id}/${diff.id} y in bounds`);
    assert(diff.radius >= 36 && diff.radius <= 52, `${spec.id}/${diff.id} click radius is fair`);
    assert(diff.label.length > 3, `${spec.id}/${diff.id} has a label`);
  }
  let minSeparation = Number.POSITIVE_INFINITY;
  for (let i = 0; i < count; i += 1) {
    for (let j = i + 1; j < count; j += 1) {
      const a = spec.differences[i];
      const b = spec.differences[j];
      minSeparation = Math.min(minSeparation, Math.hypot(a.x - b.x, a.y - b.y));
    }
  }
  assert(minSeparation >= 62, `${spec.id} differences are separated (${minSeparation.toFixed(0)}px)`);

  // Perfect play finds everything and finishes the level.
  const campaign = createCampaign();
  campaign.unlocked = LEVELS.length;
  const level = startLevel(campaign, index);
  assert(counterText(level) === `0 of ${count} found · ${count} remain`, `${spec.id} counter starts right`);
  spec.differences.forEach((diff, i) => {
    const result = markAt(campaign, diff.x, diff.y);
    assert(result.type === 'found', `${spec.id}/${diff.id} can be found`);
    assert(result.points === RULES.basePoints + Math.min(RULES.maxStreakBonus, i * RULES.streakStep),
      `${spec.id}/${diff.id} streak points`);
  });
  assert(level.finished && !level.timedOut, `${spec.id} perfect play finishes`);
  assert(level.stars === 3, `${spec.id} perfect play earns three stars`);
  assert(level.timeBonus === spec.seconds * RULES.timeBonusPerSecond, `${spec.id} time bonus`);
  assert(remaining(level).length === 0, `${spec.id} nothing remains`);
  console.log(
    `${spec.name}: ${count} differences, min separation ${minSeparation.toFixed(0)}px, `
    + `perfect score ${level.score}, ${level.stars} stars`,
  );
}

assert(totalDifferences === 54, `54 differences in total (${totalDifferences})`);
assert(kinds.size >= 8, `at least eight kinds of change (${[...kinds].join(', ')})`);

// Wrong clicks cost points, time and the streak.
{
  const campaign = createCampaign();
  const level = startLevel(campaign, 1);
  markAt(campaign, level.spec.differences[0].x, level.spec.differences[0].y);
  const scoreBefore = level.score;
  const timeBefore = level.timeLeft;
  const result = markAt(campaign, 300, 500);
  assert(result.type === 'wrong', 'a click in empty space is wrong');
  assert(level.score === scoreBefore - RULES.wrongScorePenalty, 'wrong click score penalty');
  assert(level.timeLeft === timeBefore - RULES.wrongTimePenalty, 'wrong click time penalty');
  assert(level.streak === 0 && level.mistakes === 1, 'wrong click breaks the streak');
  const again = markAt(campaign, level.spec.differences[0].x, level.spec.differences[0].y);
  assert(again.type === 'already', 'clicking a found ring is harmless');
  assert(level.mistakes === 1, 'already found clicks are not punished');
}

// Hints always point at something still hiding, and run out.
{
  const campaign = createCampaign();
  const level = startLevel(campaign, 2);
  for (let i = 0; i < RULES.hintsPerLevel; i += 1) {
    const pick = useHint(campaign);
    assert(pick && !level.found.includes(pick.id), `hint ${i + 1} picks a remaining difference`);
    markAt(campaign, pick.x, pick.y);
  }
  assert(useHint(campaign) === null, 'hints run out after three');
  assert(level.hintsUsed === 3, 'hint use is counted');
}

// The clock can end a level, and stars reflect a messy run.
{
  const campaign = createCampaign();
  const level = startLevel(campaign, 0);
  tick(campaign, level.spec.seconds + 1);
  assert(level.timedOut && level.stars === 0, 'running out of time ends the level with no stars');
  assert(campaign.screen === 'levelComplete', 'timeout shows the results screen');

  const messy = createCampaign();
  const messyLevel = startLevel(messy, 0);
  for (let i = 0; i < 6; i += 1) markAt(messy, 300, 500);
  for (const diff of messyLevel.spec.differences) markAt(messy, diff.x, diff.y);
  assert(messyLevel.finished && messyLevel.stars === 1, 'six mistakes leaves one star');
}

// A whole campaign unlocks in order and banks its score.
{
  const campaign = createCampaign();
  for (let index = 0; index < LEVELS.length; index += 1) {
    const level = startLevel(campaign, index);
    for (const diff of level.spec.differences) markAt(campaign, diff.x, diff.y);
    assert(campaign.unlocked >= Math.min(LEVELS.length, index + 2), `level ${index + 1} unlocks the next`);
  }
  assert(campaign.screen === 'campaignComplete', 'finishing the last scene completes the campaign');
  assert(campaign.stars.every((stars) => stars === 3), 'perfect campaign earns 18 stars');
  assert(campaign.totalScore > 6000, `campaign score banks (${campaign.totalScore})`);
  console.log(`Campaign: total score ${campaign.totalScore}, stars ${campaign.stars.reduce((a, b) => a + b, 0)} of 18`);
}

assert(formatTime(65) === '1:05' && formatTime(600) === '10:00', 'clock formatting');

console.log(`\nPASS: ${checks} checks across ${LEVELS.length} scenes and ${totalDifferences} differences.`);
