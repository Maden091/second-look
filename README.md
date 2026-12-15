[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Maden091/second-look/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Maden091/second-look/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# Second Look

[![make.fun bounty](https://img.shields.io/badge/make.fun-best--spot--the--difference--game-orange)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![no build step](https://img.shields.io/badge/build-none%20needed-green)](#run-it)

Four pictures, printed twice. Eight sneaky differences in every copy.
One of them is already staring at you — the title screen shows the two
kitchen panels side by side with the cat's brand-new party hat circled
in red pencil, and the first picture starts the moment you press play.

![Second Look gameplay](screenshots/1-play.jpg)

## How it plays

- **Four scenes, four moods**: a sunny kitchen (coral and teal), a night
  platform (indigo and amber), a garden party (cream and green), and a
  harbour morning (deep teal and coral). Each is drawn in code on a
  canvas; the right-hand copy runs the same drawing with eight switches
  flipped.
- **Differences you can actually see**: a kettle changes colour, the
  apples become oranges, a sunflower vanishes, the boat gets renamed
  SS NOODLE. Whole objects and whole colours, readable at thumbnail
  size — the hunt is in the looking, not in squinting at pixels.
- **Click either picture.** Your cursor is mirrored in both panels, a
  find gets circled in red pencil on both copies, and the spine between
  the panels counts down what's still hiding. A ticker tells you what
  changed ("The cat got a party hat.").
- **Feedback with a pulse**: expanding rings, floating score, a streak
  bonus that grows with consecutive finds, and a red cross plus a gentle
  two-second cost for a wrong click. Three minutes per picture; the
  timer only turns red in the last half minute.
- **Hints that help**: three per picture, a pulsing gold ring on both
  copies, minus forty points. Pause covers the pictures, so no peeking.
- **Keyboard fully supported**: arrows or WASD move a crosshair, Tab
  swaps panels, Enter guesses, H hints, P pauses, M mutes, R restarts.
- **Sound is procedural** WebAudio — soft chimes that climb with your
  streak, no audio files. Stars and a best score persist locally.

![Title screen](screenshots/2-title.jpg)
![Night Platform](screenshots/3-platform.jpg)
![Scene complete](screenshots/4-complete.jpg)

## Run it

No build step, no dependencies. Serve the `game/` folder any way you
like, or use the bundled server (Node 22+):

```sh
node serve.ts          # http://localhost:8321
```

Deterministic screenshot states are built in:
`?shot=title`, `?shot=play`, `?shot=platform`, `?shot=complete`.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` into `out/` and builds
`out/dossier.json` with the vendored make.fun library under the same
caps the scorer enforces.

## Layout

```
main.ts                  hand-in entrypoint (guards + dossier)
serve.ts                 local static server
game/index.html          canvas shell
game/src/main.js         engine: screens, input, scoring, sound
game/src/scenes.js       the four pictures, each drawn twice from one function
screenshots/             four renders of the real game
vendor/makefun-game.ts   make.fun kit library, unchanged
```

## Design notes

Print-shop proof sheets: cream paper, ink navy, one red pencil. The
chrome stays quiet so the pictures carry the colour, and each scene
owns a palette the others don't touch. UI never sits on top of the art —
header, spine, and footer frame the panels instead of covering them.
