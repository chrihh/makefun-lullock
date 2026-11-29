// sound.js — a soft pad and a small chime, quieter with every dim step.
//
// Everything is synthesised with WebAudio: no audio files, nothing loaded.
// A low pad of two slow tones plays under the whole session; when a star
// settles, one gentle note of a descending scale rings and decays. A master
// gain carries the session's loudness, and each dim step lowers it a notch,
// so by the last star the room is nearly silent. The pad starts only after
// the player's first touch, as browsers require.

const PAD_NOTES = [110.0, 164.81, 220.0]; // A2, E3, A3 — an open, sleepy chord
const CHIME_NOTES = [523.25, 493.88, 440.0, 392.0, 349.23, 329.63]; // one per star, descending
const STEP_GAIN = [0.16, 0.138, 0.118, 0.1, 0.084, 0.07, 0.058]; // loudness at each dim step

export function createSound() {
  return {
    ctx: null,
    master: null,
    padGain: null,
    dimLevel: 0,
    started: false,
  };
}

// startSound(sound) — open the audio context and fade the pad in. Called
// from the first player gesture; safe to call again (it does nothing twice).
export function startSound(sound) {
  if (sound.started) return;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return;
  const ctx = new Ctor();
  sound.ctx = ctx;
  sound.master = ctx.createGain();
  sound.master.gain.value = STEP_GAIN[0];
  sound.master.connect(ctx.destination);

  // The pad: three quiet oscillators through one low, slow filter.
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 520;
  sound.padGain = ctx.createGain();
  sound.padGain.gain.value = 0;
  sound.padGain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 4);
  filter.connect(sound.padGain);
  sound.padGain.connect(sound.master);
  for (const freq of PAD_NOTES) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.connect(filter);
    osc.start();
  }
  // A slow swell on the filter, so the pad breathes a little as it plays.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 90;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  lfo.start();
  sound.started = true;
}

// quietenTo(sound, dimLevel) — lower the master gain to a dim step's level,
// gliding over a few seconds so the quiet, like the dark, never jumps.
export function quietenTo(sound, dimLevel) {
  sound.dimLevel = dimLevel;
  if (!sound.started || !sound.master) return;
  const target = STEP_GAIN[Math.max(0, Math.min(6, dimLevel))];
  sound.master.gain.cancelScheduledValues(sound.ctx.currentTime);
  sound.master.gain.setValueAtTime(sound.master.gain.value, sound.ctx.currentTime);
  sound.master.gain.linearRampToValueAtTime(target, sound.ctx.currentTime + 3);
}

// playSettleChime(sound, starIndex) — the soft note for one settled star.
export function playSettleChime(sound, starIndex) {
  if (!sound.started || !sound.ctx) return;
  const ctx = sound.ctx;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = CHIME_NOTES[Math.max(0, Math.min(5, starIndex))];
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.6, now + 0.4);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 3.2);
  osc.connect(gain);
  gain.connect(sound.master);
  osc.start(now);
  osc.stop(now + 3.4);
}

// fadePadOut(sound) — as the breathing cue begins, let the pad sink away
// until only the breath tone is left.
export function fadePadOut(sound) {
  if (!sound.started || !sound.padGain) return;
  const now = sound.ctx.currentTime;
  sound.padGain.gain.cancelScheduledValues(now);
  sound.padGain.gain.setValueAtTime(sound.padGain.gain.value, now);
  sound.padGain.gain.linearRampToValueAtTime(0.04, now + 6);
}

// playBreathTone(sound, swelling) — one very low, very quiet tone that
// follows the breath circle: swelling true while the breath comes in.
export function playBreathTone(sound, swelling) {
  if (!sound.started || !sound.ctx) return;
  const ctx = sound.ctx;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 196.0;
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  const peak = swelling ? 0.22 : 0.14;
  const span = swelling ? 4 : 6;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(peak, now + span * 0.7);
  gain.gain.linearRampToValueAtTime(0, now + span);
  osc.connect(gain);
  gain.connect(sound.master);
  osc.start(now);
  osc.stop(now + span + 0.1);
}
