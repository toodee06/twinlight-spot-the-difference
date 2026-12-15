// A tiny seeded generator. It only places decorative specks such as stars, leaves
// and bubbles. The differences themselves are fixed by hand in scenes.js, so a
// seed can never make a level unfair or move a target.

export function makeRng(seed) {
  let state = (Number(seed) || 1) >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return function next() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function seededPoints(seed, count, width, height, margin = 0) {
  const next = makeRng(seed);
  const points = [];
  for (let i = 0; i < count; i += 1) {
    points.push({
      x: margin + next() * (width - margin * 2),
      y: margin + next() * (height - margin * 2),
      r: 0.6 + next() * 1.9,
      phase: next() * Math.PI * 2,
    });
  }
  return points;
}
