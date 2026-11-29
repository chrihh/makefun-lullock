// main.js — the session itself: title, the slow puzzle, the breathing cue,
// and rest, wired to the ring, the sound, the dimming and the player's hand.
//
// One session runs: the title rests over the bright ring; a first touch
// begins; each settled star dims the scene one step and quiets the pad one
// notch; the sixth star lets the ring go still and the breathing cue takes
// over; three breaths later the session rests, and can be drifted through
// again. There is no score, no timer and no way to fail.

import { paletteAt } from './palette.js';
import { anyStarInNotch, createRing, settleStar, updateRing } from './ring.js';
import { createSound, fadePadOut, playBreathTone, playSettleChime, quietenTo, startSound } from './sound.js';
import { breathState, createBreath, updateBreath } from './breath.js';
import { attachInput } from './input.js';
import { renderFrame } from './render.js';
import { readShot, stageShot } from './shots.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const overlays = {
  title: document.getElementById('title'),
  hint: document.getElementById('hint'),
  breathe: document.getElementById('breath'),
  breathLabel: document.getElementById('breath-label'),
  rest: document.getElementById('rest'),
};

function createSession() {
  return {
    ring: createRing(),
    sound: createSound(),
    breath: createBreath(),
    phase: 'title', // title | play | breathe | rest
    dim: 0, // the light as it is now, gliding toward dimTarget
    dimTarget: 0,
    breatheIn: 0, // seconds left between the last star and the breathing cue
    fixedTime: null, // set only for staged screenshots
  };
}

let session = createSession();

function showOverlay(name) {
  for (const key of ['title', 'breathe', 'rest']) {
    overlays[key].classList.toggle('show', key === name);
  }
  overlays.hint.classList.toggle('show', name === 'play');
}

function beginPlay() {
  if (session.phase !== 'title') return;
  startSound(session.sound);
  session.phase = 'play';
  showOverlay('play');
}

function trySettle() {
  if (session.phase === 'title') { beginPlay(); return; }
  if (session.phase === 'rest') { restart(); return; }
  if (session.phase !== 'play') return;
  const star = anyStarInNotch(session.ring);
  if (!star) return;
  const index = session.ring.stars.indexOf(star);
  if (settleStar(session.ring, star)) {
    playSettleChime(session.sound, index);
    session.dimTarget = session.ring.settledCount;
    quietenTo(session.sound, session.ring.settledCount);
    if (session.ring.settledCount === 6) {
      session.breatheIn = 3.0; // a few quiet seconds, then the cue
      session.ring.wish = 0;
    }
  }
}

function restart() {
  const sound = session.sound;
  session = createSession();
  session.sound = sound; // the pad, once open, stays open
  if (sound.started) quietenTo(sound, 0);
  showOverlay('title');
}

function startBreathing() {
  session.phase = 'breathe';
  session.breath = createBreath();
  fadePadOut(session.sound);
  playBreathTone(session.sound, true);
  showOverlay('breath');
}

function update(dt) {
  if (session.phase === 'play') {
    updateRing(session.ring, dt);
    if (session.breatheIn > 0) {
      session.breatheIn -= dt;
      if (session.breatheIn <= 0) startBreathing();
    }
  }
  // The light glides toward its next resting place, never jumping.
  const glide = 0.45 * dt;
  if (session.dim < session.dimTarget) session.dim = Math.min(session.dimTarget, session.dim + glide);
  if (session.dim > session.dimTarget) session.dim = Math.max(session.dimTarget, session.dim - glide);

  if (session.phase === 'breathe') {
    const newPhase = updateBreath(session.breath, dt);
    if (newPhase === 'in') playBreathTone(session.sound, true);
    if (newPhase === 'out') playBreathTone(session.sound, false);
    const label = breathState(session.breath).label;
    if (overlays.breathLabel.textContent !== label) overlays.breathLabel.textContent = label;
    if (session.breath.done) {
      session.phase = 'rest';
      showOverlay('rest');
    }
  }
}

function draw(time) {
  const notchStar = session.phase === 'play' ? anyStarInNotch(session.ring) : null;
  if (session.phase === 'play') {
    overlays.hint.textContent = session.breatheIn > 0
      ? 'all six stars are asleep'
      : notchStar
        ? 'a star is resting in the notch — press space, or click, to settle it'
        : 'turn the ring slowly — drag, or hold ← →';
  }
  renderFrame(ctx, {
    palette: paletteAt(session.dim),
    dim: session.dim,
    ring: session.ring,
    notchStar,
    phase: session.phase,
    breathScale: session.phase === 'breathe' ? breathState(session.breath).scale : 0,
    time,
  });
}

attachInput(canvas, {
  onWish: (wish) => { if (session.phase === 'play' && session.breatheIn <= 0) session.ring.wish = wish; },
  onDrag: (dx) => {
    if (session.phase === 'play' && session.breatheIn <= 0) {
      session.ring.angle += dx * 0.002;
      session.ring.idleTime = 0;
    }
  },
  onSettle: trySettle,
  onTouch: () => { if (session.phase === 'title') beginPlay(); },
  onRestart: () => { if (session.phase === 'rest' || session.phase === 'breathe') restart(); },
});

// A staged screenshot, or the living session.
const shot = readShot();
if (shot) {
  stageShot(session, shot);
  showOverlay(session.phase === 'play' ? 'play' : session.phase);
  if (session.phase === 'breathe') {
    overlays.breathLabel.textContent = breathState(session.breath).label;
  }
  draw(session.fixedTime);
  window.__shotReady = true;
} else {
  showOverlay('title');
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw(now / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
