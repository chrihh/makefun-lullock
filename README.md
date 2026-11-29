[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/chrihh/makefun-lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/chrihh/makefun-lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock

The bedtime puzzle that dims you to sleep. One slow wooden ring carries six
tired stars, each a few degrees out of place. Turn the ring gently — drag,
or hold the arrow keys — and when a star rests in the notch at the top,
press space or click to settle it. There is no score, no timer, no fail
state and no fast action: the whole session is a wind down.

Each settled star dims the scene one of six steps and quiets the soft pad
underneath it by one notch, both gliding so nothing ever jumps. When the
sixth star falls asleep the ring goes still, and a breathing cue closes the
session: three slow breaths in and out, then rest.

## Play it

Serve the `game/` folder with any static server and open `index.html` in a
desktop browser — or, with Node 22:

```
node serve.ts
```

then open http://localhost:8123. Everything runs from the files in `game/`;
nothing is loaded over the network, and the sound is synthesised in the
browser.

## How it is built

- `game/src/ring.js` — the ring, its six stars and the settle rule
- `game/src/palette.js` — the seven resting palettes of the six dim steps
- `game/src/sound.js` — the WebAudio pad, the settle chimes, the breath tone
- `game/src/breath.js` — the rhythm of the closing breathing cue
- `game/src/render.js` — sky, hills, moon, ring and stars on the canvas
- `game/src/input.js` — drag and keys, at the ring's own pace
- `game/src/main.js` — the session: title, puzzle, breathing, rest
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output and writes its dossier with the vendored make.fun library
