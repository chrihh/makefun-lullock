// breath.js — the closing cue: three slow breaths, then rest.
//
// When the last star settles, the puzzle gives way to a breathing circle.
// Each breath swells for four seconds (breathe in), rests, settles back for
// six (breathe out), rests — three times, unhurried. This file only keeps
// the rhythm: which breath, which part of it, and how wide the circle is.

export const BREATH_COUNT = 3;
const IN_SECONDS = 4;
const HOLD_IN_SECONDS = 1.6;
const OUT_SECONDS = 6;
const HOLD_OUT_SECONDS = 1.6;
const BREATH_SECONDS = IN_SECONDS + HOLD_IN_SECONDS + OUT_SECONDS + HOLD_OUT_SECONDS;

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

// createBreath() — a fresh cue, not yet begun.
export function createBreath() {
  return { elapsed: 0, done: false, lastPhase: 'in' };
}

// breathState(breath) — where the cue stands: { index, phase, scale, label }
// scale runs 0 (resting size) to 1 (full breath in); label is the words the
// screen shows for this part of the breath.
export function breathState(breath) {
  const total = BREATH_SECONDS * BREATH_COUNT;
  if (breath.elapsed >= total) {
    return { index: BREATH_COUNT, phase: 'done', scale: 0, label: '' };
  }
  const index = Math.floor(breath.elapsed / BREATH_SECONDS);
  const t = breath.elapsed - index * BREATH_SECONDS;
  if (t < IN_SECONDS) {
    return { index, phase: 'in', scale: easeInOut(t / IN_SECONDS), label: 'breathe in' };
  }
  const afterIn = t - IN_SECONDS;
  if (afterIn < HOLD_IN_SECONDS) {
    return { index, phase: 'hold-in', scale: 1, label: 'breathe in' };
  }
  const afterHold = afterIn - HOLD_IN_SECONDS;
  if (afterHold < OUT_SECONDS) {
    return { index, phase: 'out', scale: 1 - easeInOut(afterHold / OUT_SECONDS), label: 'breathe out' };
  }
  return { index, phase: 'hold-out', scale: 0, label: 'breathe out' };
}

// updateBreath(breath, dt) — advance the cue; returns the phase the cue is
// in now, so the caller can start a breath tone when a new phase begins.
export function updateBreath(breath, dt) {
  breath.elapsed += dt;
  const state = breathState(breath);
  if (state.phase === 'done') breath.done = true;
  const phase = state.phase;
  const changed = phase !== breath.lastPhase;
  breath.lastPhase = phase;
  return changed ? phase : null;
}
