// All sound is synthesized with WebAudio. No audio files, nothing to fetch.
// The context is created on the first user gesture, as browsers require.

let context = null;
let enabled = true;

export function setSoundOn(on) {
  enabled = on;
}

export function unlockAudio() {
  if (!context && typeof window !== 'undefined' && window.AudioContext) {
    context = new window.AudioContext();
  }
  if (context && context.state === 'suspended') context.resume();
}

function tone(freq, start, duration, type = 'sine', volume = 0.16, slideTo = null) {
  if (!enabled || !context) return;
  const t0 = context.currentTime + start;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(context.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export const sounds = {
  click() { tone(660, 0, 0.08, 'triangle', 0.1); },
  found(streak = 1) {
    const lift = Math.min(streak - 1, 6) * 40;
    tone(740 + lift, 0, 0.16, 'sine', 0.18);
    tone(1108 + lift, 0.07, 0.22, 'sine', 0.16);
    tone(1479 + lift, 0.14, 0.28, 'triangle', 0.12);
  },
  wrong() {
    tone(196, 0, 0.22, 'sawtooth', 0.07, 130);
    tone(147, 0.02, 0.24, 'triangle', 0.12, 98);
  },
  hint() {
    tone(988, 0, 0.3, 'sine', 0.12);
    tone(1319, 0.12, 0.36, 'sine', 0.1);
  },
  complete() {
    [523, 659, 784, 1047, 1319].forEach((freq, i) => {
      tone(freq, i * 0.11, 0.42, 'triangle', 0.16);
    });
    tone(1568, 0.58, 0.6, 'sine', 0.12);
  },
  tick() { tone(880, 0, 0.05, 'square', 0.04); },
};
