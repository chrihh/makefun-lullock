// render.js — draws one frame of the evening on the canvas.
//
// Everything is drawn from the palette for the current dim level: sky,
// hills, the wooden ring and its six stars, a crescent moon, and — at the
// end — the breathing circle. Nothing flashes or jumps; the only motions
// are the ring's slow turn, the stars' soft pulse and the breath's swell.

import { NOTCH_ANGLE, starAngle } from './ring.js';

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
const CENTER_X = 640;
const CENTER_Y = 340;
const RING_OUTER = 218;
const RING_INNER = 148;
const STAR_ORBIT = (RING_OUTER + RING_INNER) / 2;

// The small stars of the sky itself, placed once from a fixed seed so the
// night is the same night on every visit; they fade in as the scene dims.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const SKY_STARS = (() => {
  const rand = mulberry32(20261129);
  const stars = [];
  for (let i = 0; i < 110; i++) {
    stars.push({ x: rand() * VIEW_WIDTH, y: rand() * VIEW_HEIGHT * 0.55, r: 0.7 + rand() * 1.4, phase: rand() * Math.PI * 2 });
  }
  return stars;
})();

function drawSky(ctx, pal, dim, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  grad.addColorStop(0, pal.skyTop);
  grad.addColorStop(0.55, pal.skyMid);
  grad.addColorStop(1, pal.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  // The sky's own stars arrive as the light goes.
  const alpha = Math.max(0, (dim - 0.8) / 5.2) * 0.85;
  if (alpha > 0.01) {
    ctx.fillStyle = pal.moon;
    for (const s of SKY_STARS) {
      const twinkle = 0.75 + 0.25 * Math.sin(time * 0.6 + s.phase);
      ctx.globalAlpha = alpha * twinkle;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

function drawMoon(ctx, pal, dim) {
  const x = 1085;
  const y = 118;
  const r = 40;
  ctx.save();
  ctx.globalAlpha = 0.55 + dim * 0.07;
  ctx.fillStyle = pal.moon;
  // A crescent: the moon's disc with a second disc, pushed well off centre
  // and wide enough to bite across the rim, left unfilled.
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.arc(x + 24, y - 10, r * 0.8, 0, Math.PI * 2);
  ctx.fill('evenodd');
  ctx.restore();
}

function drawHills(ctx, pal) {
  // Two slow sine silhouettes and the ground the ring rests above.
  ctx.fillStyle = pal.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  for (let x = 0; x <= VIEW_WIDTH; x += 16) {
    ctx.lineTo(x, 560 - Math.sin(x * 0.004 + 1.2) * 34 - Math.sin(x * 0.0016) * 22);
  }
  ctx.lineTo(VIEW_WIDTH, VIEW_HEIGHT);
  ctx.lineTo(0, VIEW_HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = pal.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 622);
  for (let x = 0; x <= VIEW_WIDTH; x += 16) {
    ctx.lineTo(x, 622 - Math.sin(x * 0.003 + 4.1) * 24 - Math.sin(x * 0.0021 + 2.0) * 14);
  }
  ctx.lineTo(VIEW_WIDTH, VIEW_HEIGHT);
  ctx.lineTo(0, VIEW_HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = pal.ground;
  ctx.fillRect(0, 668, VIEW_WIDTH, VIEW_HEIGHT - 668);
}

function starPath(ctx, x, y, outer, inner, rotation) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? outer : inner;
    const a = rotation + (i * Math.PI) / 5 - Math.PI / 2;
    const px = x + Math.cos(a) * radius;
    const py = y + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawRing(ctx, pal, ring, time) {
  // The wooden band.
  ctx.lineWidth = RING_OUTER - RING_INNER;
  ctx.strokeStyle = pal.ringWood;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, STAR_ORBIT, 0, Math.PI * 2);
  ctx.stroke();
  // A soft edge light along the band's rim.
  ctx.lineWidth = 3;
  ctx.strokeStyle = pal.ringEdge;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, RING_OUTER - 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, RING_INNER + 2, 0, Math.PI * 2);
  ctx.stroke();
  // Segment ticks between the stars.
  ctx.strokeStyle = pal.ringEdge;
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    const a = ring.angle + (i * Math.PI) / 3 + Math.PI / 6;
    ctx.beginPath();
    ctx.moveTo(CENTER_X + Math.cos(a) * (RING_INNER + 8), CENTER_Y + Math.sin(a) * (RING_INNER + 8));
    ctx.lineTo(CENTER_X + Math.cos(a) * (RING_OUTER - 8), CENTER_Y + Math.sin(a) * (RING_OUTER - 8));
    ctx.stroke();
  }
  // The hub: a quiet disc with a small crescent, at the ring's heart.
  ctx.fillStyle = pal.hub;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = pal.ringWood;
  ctx.beginPath();
  ctx.arc(CENTER_X + 19, CENTER_Y - 8, 33, 0, Math.PI * 2);
  ctx.fill();
}

function drawNotch(ctx, pal, waiting) {
  // Two small posts at the top of the ring mark the notch a star rests in.
  const nx = CENTER_X + Math.cos(NOTCH_ANGLE) * STAR_ORBIT;
  const ny = CENTER_Y + Math.sin(NOTCH_ANGLE) * STAR_ORBIT;
  if (waiting) {
    const glow = ctx.createRadialGradient(nx, ny, 4, nx, ny, 62);
    glow.addColorStop(0, 'rgba(255,217,138,0.5)');
    glow.addColorStop(1, 'rgba(255,217,138,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(nx, ny, 62, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = pal.ringEdge;
  for (const side of [-1, 1]) {
    const a = NOTCH_ANGLE + side * 0.16;
    const x = CENTER_X + Math.cos(a) * STAR_ORBIT;
    const y = CENTER_Y + Math.sin(a) * STAR_ORBIT;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStars(ctx, pal, ring, time, notchStar) {
  for (const star of ring.stars) {
    const a = starAngle(ring, star);
    const x = CENTER_X + Math.cos(a) * STAR_ORBIT;
    const y = CENTER_Y + Math.sin(a) * STAR_ORBIT;
    const waiting = star === notchStar;
    if (!star.settled) {
      const pulse = waiting ? 0.75 + 0.25 * Math.sin(time * 2.2) : 0.5 + 0.14 * Math.sin(time * 1.3 + star.slot * 3);
      const glow = ctx.createRadialGradient(x, y, 2, x, y, waiting ? 54 : 38);
      glow.addColorStop(0, `rgba(255,211,132,${0.55 * pulse + star.bloom * 0.4})`);
      glow.addColorStop(1, 'rgba(255,211,132,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, waiting ? 54 : 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.starLit;
      starPath(ctx, x, y, waiting ? 19 : 16, 7.5, time * 0.05);
      ctx.fill();
    } else {
      if (star.bloom > 0.02) {
        const glow = ctx.createRadialGradient(x, y, 2, x, y, 58);
        glow.addColorStop(0, `rgba(255,225,170,${star.bloom * 0.6})`);
        glow.addColorStop(1, 'rgba(255,225,170,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, 58, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = pal.starRest;
      starPath(ctx, x, y, 13, 6, 0);
      ctx.fill();
    }
  }
}

function drawBreathCircle(ctx, pal, scale) {
  const radius = 58 + scale * 58;
  const glow = ctx.createRadialGradient(CENTER_X, CENTER_Y, 4, CENTER_X, CENTER_Y, radius * 2.2);
  glow.addColorStop(0, 'rgba(240,230,200,0.34)');
  glow.addColorStop(1, 'rgba(240,230,200,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, radius * 2.2, 0, Math.PI * 2);
  ctx.fill();
  // The circle itself stays soft and translucent — a breath, not a moon.
  ctx.fillStyle = pal.moon;
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.75;
  ctx.lineWidth = 2;
  ctx.strokeStyle = pal.moon;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawVignette(ctx, dim) {
  const grad = ctx.createRadialGradient(CENTER_X, CENTER_Y, 320, CENTER_X, CENTER_Y, 780);
  grad.addColorStop(0, 'rgba(6,6,18,0)');
  grad.addColorStop(1, `rgba(6,6,18,${0.18 + dim * 0.05})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
}

// renderFrame(ctx, view) — view: { palette, dim, ring, notchStar, phase,
// breathScale, time }. Phase 'breathe' or 'rest' swaps the ring for the
// breathing circle (in 'rest' the circle is gone and the ring rests dim).
export function renderFrame(ctx, view) {
  const { palette: pal, dim, ring, notchStar, phase, breathScale, time } = view;
  drawSky(ctx, pal, dim, time);
  drawMoon(ctx, pal, dim);
  drawHills(ctx, pal);
  if (phase === 'breathe') {
    drawBreathCircle(ctx, pal, breathScale);
  } else {
    drawRing(ctx, pal, ring, time);
    drawNotch(ctx, pal, Boolean(notchStar));
    drawStars(ctx, pal, ring, time, notchStar);
  }
  drawVignette(ctx, dim);
}
