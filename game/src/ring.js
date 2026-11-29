// ring.js — the one slow puzzle: a wooden ring carrying six stars.
//
// The ring turns as one piece. Each star sits a few degrees off the even
// spacing, so settling all six asks the player to turn the ring slowly back
// and forth, bringing one star at a time to rest in the notch at the top.
// There is no way to hurry: the turn eases toward the player's wish and its
// speed is capped at a drowsy few degrees a second.

export const STAR_COUNT = 6;
export const NOTCH_ANGLE = -Math.PI / 2; // the top of the ring
const SETTLE_WINDOW = 0.085; // radians either side of the notch that count as resting in it
const MAX_TURN_SPEED = 0.16; // radians per second — a slow, sleepy turn
const TURN_EASE = 1.6; // how gently the ring answers the player's hand

// Each star's small offset from its even place, in radians: the puzzle.
const WOBBLE = [-0.13, 0.07, -0.05, 0.11, -0.09, 0.04];

function angularDistance(a, b) {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

export function createRing() {
  return {
    angle: 0.30, // where the ring starts: the nearest star a short turn away
    velocity: 0,
    wish: 0, // the turn the player is asking for, -1..1
    stars: WOBBLE.map((wobble, i) => ({
      slot: (i * Math.PI * 2) / STAR_COUNT + wobble,
      settled: false,
      bloom: 0, // settle glow, 1 at the moment of settling, fading after
    })),
    settledCount: 0,
    idleTime: 0, // seconds since the player last turned the ring
  };
}

// starAngle(ring, star) — where a star sits on screen right now, in radians.
export function starAngle(ring, star) {
  return ring.angle + star.slot;
}

// starInNotch(ring, star) — is this unsettled star resting in the notch?
export function starInNotch(ring, star) {
  return !star.settled && angularDistance(starAngle(ring, star), NOTCH_ANGLE) < SETTLE_WINDOW;
}

// anyStarInNotch(ring) — the star waiting to be settled, or null.
export function anyStarInNotch(ring) {
  for (const star of ring.stars) {
    if (starInNotch(ring, star)) return star;
  }
  return null;
}

// settleStar(ring, star) — put a star to rest. Returns false if it was not
// resting in the notch; settling is the only thing that advances the dimming.
export function settleStar(ring, star) {
  if (!starInNotch(ring, star)) return false;
  star.settled = true;
  star.bloom = 1;
  ring.settledCount += 1;
  return true;
}

// updateRing(ring, dt) — ease the turn, sway almost imperceptibly when the
// player's hand has been still a while, and let settle blooms fade.
export function updateRing(ring, dt) {
  const target = ring.wish * MAX_TURN_SPEED;
  ring.velocity += (target - ring.velocity) * Math.min(1, TURN_EASE * dt);
  ring.angle += ring.velocity * dt;
  if (ring.wish === 0) {
    ring.idleTime += dt;
    // A barely-there breathing sway once the hand has rested for a while.
    ring.angle += Math.sin(ring.idleTime * 0.35) * 0.00035;
  } else {
    ring.idleTime = 0;
  }
  for (const star of ring.stars) {
    if (star.bloom > 0) star.bloom = Math.max(0, star.bloom - dt * 0.25);
  }
}
