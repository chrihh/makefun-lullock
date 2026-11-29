// palette.js — the colours of the evening, in seven resting places.
//
// Lullock dims in six steps, one for each star the player settles. This file
// holds the palette at each whole step (0 = first dusk, 6 = deep night) and
// blends smoothly between them, so the light never jumps: paletteAt takes a
// fractional dim level and returns every colour the renderer needs, mixed
// from the two neighbouring steps.

const STOPS = [
  { // 0 — first dusk: warm horizon, soft indigo above
    skyTop: '#5d63a8', skyMid: '#9a8cc0', skyLow: '#e9b489',
    hillFar: '#6b669c', hillNear: '#454270', ground: '#35325a',
    ringWood: '#8a6a4e', ringEdge: '#c9a06f', hub: '#e9d9b8',
    starLit: '#ffd98a', starRest: '#b9bede', ink: '#fff3df', moon: '#f5edd6',
  },
  { // 1
    skyTop: '#52579c', skyMid: '#8d81b4', skyLow: '#dda87f',
    hillFar: '#605c90', hillNear: '#3e3c64', ground: '#2f2d52',
    ringWood: '#7d6046', ringEdge: '#b28a63', hub: '#ddcbab',
    starLit: '#ffd384', starRest: '#aeb4d2', ink: '#f7ecd9', moon: '#f3ead2',
  },
  { // 2
    skyTop: '#474c8e', skyMid: '#7e74a4', skyLow: '#cb9872',
    hillFar: '#555180', hillNear: '#37355a', ground: '#2a2849',
    ringWood: '#70563f', ringEdge: '#9a7a58', hub: '#cfbd9c',
    starLit: '#fecf7c', starRest: '#a3a9c6', ink: '#eee0cb', moon: '#f0e7cc',
  },
  { // 3 — halfway down
    skyTop: '#3c417e', skyMid: '#6e6892', skyLow: '#b38563',
    hillFar: '#4a4770', hillNear: '#302e4e', ground: '#242241',
    ringWood: '#634c38', ringEdge: '#836a4e', hub: '#bfab8a',
    starLit: '#fbc873', starRest: '#989eb8', ink: '#e2d2ba', moon: '#eee4c6',
  },
  { // 4
    skyTop: '#31366c', skyMid: '#5d5a80', skyLow: '#94704f',
    hillFar: '#3f3c5e', hillNear: '#28263f', ground: '#1e1c36',
    ringWood: '#554231', ringEdge: '#6c5942', hub: '#ac9878',
    starLit: '#f5bf6a', starRest: '#8d93a9', ink: '#d3c2a8', moon: '#ece1c0',
  },
  { // 5
    skyTop: '#272b58', skyMid: '#4c4a6c', skyLow: '#74593d',
    hillFar: '#343152', hillNear: '#211f34', ground: '#181730',
    ringWood: '#473827', ringEdge: '#574936', hub: '#97836a',
    starLit: '#eeb461', starRest: '#82879b', ink: '#c2b096', moon: '#e9ddba',
  },
  { // 6 — deep night: everything low and quiet, still readable
    skyTop: '#1d2044', skyMid: '#3b3a58', skyLow: '#57452f',
    hillFar: '#292741', hillNear: '#1a192b', ground: '#121126',
    ringWood: '#3a2d20', ringEdge: '#453a2c', hub: '#847257',
    starLit: '#e6a857', starRest: '#787e8e', ink: '#b0a086', moon: '#e7dab4',
  },
];

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const r = Math.round(ca[0] + (cb[0] - ca[0]) * t);
  const g = Math.round(ca[1] + (cb[1] - ca[1]) * t);
  const bl = Math.round(ca[2] + (cb[2] - ca[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

// paletteAt(dim) — dim is a float in [0, 6]; returns a colour for every key.
export function paletteAt(dim) {
  const clamped = Math.max(0, Math.min(6, dim));
  const lo = Math.floor(clamped);
  const hi = Math.min(6, lo + 1);
  const t = clamped - lo;
  const out = {};
  for (const key of Object.keys(STOPS[0])) {
    out[key] = t === 0 ? STOPS[lo][key] : mix(STOPS[lo][key], STOPS[hi][key], t);
  }
  return out;
}

export const DIM_STEPS = 6;
