[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Maden091/second-look/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Maden091/second-look/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# Second Look

[![make.fun bounty](https://img.shields.io/badge/make.fun-best--spot--the--difference--game-orange)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![no build step](https://img.shields.io/badge/build-none%20needed-green)](#run-it)

A spot-the-difference game for the [make.fun "best spot the difference
game" bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400),
played like a proofreader at a paper desk. Four pictures are each
printed twice — **the original** and **the copy** — and eight details
have quietly changed between the two printings. Circle every change
in red pencil before the clock runs out.

![Second Look gameplay](screenshots/1-play.jpg)

## How to play

- **Compare the same spot twice.** The cursor ring mirrors across
  both sheets: wherever you point on one picture, a red ring marks
  the matching place on the other, so your eye never loses its place
  crossing the gutter.
- **Click either picture** to claim a difference. A correct claim is
  circled in red pencil on *both* sheets and named in the list below
  ("the cat's bell", "apple or pear"). A wrong mark costs **four
  seconds** and breaks your streak; re-clicking a circled spot is
  free.
- **Streaks pay.** Consecutive finds without a mistake are worth
  100, 120, 140 … points, and leftover time converts at five points
  a second when the scene is finished.
- **Hints** (H, three per scene) make the pencil hover over one
  unfound difference for a few seconds, at a cost of 50 points.
- **The clock is real.** Run out and the scene ends with the missed
  differences dashed on both sheets, so you can see exactly what
  your eye skipped. Pausing (P) covers the pictures — no free looks.
- **Stars** per scene (up to three) and best scores are kept between
  visits. Finish all four scenes for the full proofed set.

## The four pictures

| Scene | Picture | Clock |
|---|---|---|
| Kiosk at Opening Time | a morning street: awning, jars, a cat with a bell | 2:30 |
| The Pantry Shelf | breakfast things: teapot steam, bottles, plates | 2:45 |
| Last Train Platform | platform 2 after dark: signal, moon, suitcase | 3:00 |
| Greenhouse Morning | hanging vines, a butterfly, a dripping watering can | 3:15 |

Every scene is drawn in code on canvas — the copy is the same drawing
with eight deliberate branches, so the differences are defined by the
scene data, never by two hand-made images drifting apart.

## Controls

- **Mouse:** point to compare, click to circle.
- **Keyboard:** arrow keys or WASD move the ring, **Tab** switches
  sheet, **Enter** or **Space** marks, **H** hint, **P** pause,
  **R** restart, **M** mute, **1–4** pick a scene from the menu.
- Sound is procedural WebAudio — pencil scribbles, soft thuds, a
  small chime per find. No audio files.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static file server. Plain HTML and
JavaScript with **no build step, no libraries, no external assets
and no network requests** — every pixel and sound is generated in
code. (Opening `game/index.html` via `file://` will not work in
Chrome because ES modules require HTTP; use `serve.ts`.)

To hand the entry in exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to `out/` and writes
`out/dossier.json` via the vendored make.fun library.

Deterministic screenshot states: `?shot=play|title|platform|complete`
(see `shots.json`).

## Structure

```
main.ts                  entry program: copies game/ + screenshots/, writes dossier.json
serve.ts                 tiny static server for local play
vendor/makefun-game.ts   make.fun kit library, unchanged
game/index.html          page shell and canvas
game/src/main.js         engine: desk, mirror ring, pencil marks, clock, sound
game/src/scenes.js       the four pictures and their eight differences each
screenshots/             1-play (cover), 2-title, 3-platform, 4-complete
```
