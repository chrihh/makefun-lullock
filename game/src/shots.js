// shots.js — stages the scenes the maker's screenshots are taken from.
//
// With ?shot=<name> in the address, the session is set to a fixed, quiet
// moment — a named phase, a chosen number of settled stars, the ring at a
// chosen turn, a fixed clock — and window.__shotReady is raised once it is
// drawn, so a headless browser can photograph exactly that moment. Without
// the parameter this file does nothing at all.

import { NOTCH_ANGLE } from './ring.js';

const SCENES = {
  // The cover: the title over the bright, untouched ring.
  title: { phase: 'title', settled: 0, dim: 0, angle: 1.05, time: 2.0 },
  // Early play: one star asleep, the next nearing the notch, still dusk.
  play: { phase: 'play', settled: 1, dim: 1, angle: null, time: 5.0 },
  // Late play: five stars asleep, the last resting in the notch, deep dim.
  dim: { phase: 'play', settled: 5, dim: 5, angle: null, time: 9.0 },
  // The close: the breathing cue, mid first breath in.
  breathe: { phase: 'breathe', settled: 6, dim: 6, angle: 0.62, breathElapsed: 2.2, time: 3.0 },
};

// readShot() — the scene named in the address, or null for a live session.
export function readShot() {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('shot');
  if (!name || !SCENES[name]) return null;
  return { name, ...SCENES[name] };
}

// stageShot(session, scene) — put a session into a scene's fixed moment:
// settle the scene's stars, turn the ring so the next star rests in the
// notch (for the play scenes), and set the dimming and the breath clock.
export function stageShot(session, scene) {
  const { ring } = session;
  for (let i = 0; i < scene.settled; i++) {
    ring.stars[i].settled = true;
  }
  ring.settledCount = scene.settled;
  if (scene.angle === null) {
    // Rest the next unsettled star exactly in the notch.
    const next = ring.stars[scene.settled];
    ring.angle = NOTCH_ANGLE - next.slot;
  } else {
    ring.angle = scene.angle;
  }
  ring.velocity = 0;
  session.dim = scene.dim;
  session.dimTarget = scene.dim;
  session.phase = scene.phase;
  if (scene.breathElapsed !== undefined) {
    session.breath.elapsed = scene.breathElapsed;
  }
  session.fixedTime = scene.time;
}
