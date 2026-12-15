[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Maden091/second-look/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Maden091/second-look/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# Second Look (v3)

A vibrant, comedy-first **Spot the Difference** browser game rendered 100% procedurally on HTML5 Canvas with synthesized WebAudio sound effects — zero external images, fonts, or dependencies.

## Highlights

- **4 Sunlit Illustrated Scenes × 8 Hilarious Differences (32 Visual Gags)**:
  1. **Royal Tea Party** — A tuxedo cat's missing crown, a goldfish leaping from a teapot, a fried-egg wall clock, a rubber-ducky cake topper, a giraffe poking past the conservatory window, and more.
  2. **Express Platform** — A bear conductor wearing a birthday cake, heart balloons rising from the locomotive chimney, a palm tree erupting out of a suitcase, a pigeon in red rain boots, and a destination board bound for the Moon.
  3. **Chaotic Kitchen** — A chef fox tossing a beach ball, a frog relaxing in a copper stockpot, sneakers baking in the brick oven, a tennis racket on the pan rack, and a lobster making a getaway.
  4. **Sunny Grand Gallery** — A T-Rex in star sunglasses, a marble bust blowing bubblegum, a cheeseburger in a gilt frame, a knight jamming on an electric guitar, and a hatching dinosaur egg.
- **Click Either Panel**: Every difference can be clicked or tapped on **Panel A** or **Panel B**, with synchronized hand-drawn ink rings, sparkle bursts, and witty score floaters.
- **Tactile Gameplay**: Score & streak multiplier, timer, generous Hint spotlight (`H`), audio toggle (`M`), scene jump (`1`–`4`), restart (`R`), and celebratory scene-complete postcards.
- **Deterministic Screenshot Modes**:
  - `/?shot=title` — Editorial cover poster with live mini teaser
  - `/?shot=play` — Scene 1 active gameplay with 2 spotted gags
  - `/?shot=platform` — Scene 2 (Express Platform) with active streak & hint beacon
  - `/?shot=complete` — Scene completion postcard overlay

## Quick Start

Requires **Node.js 22+**.

```bash
# Launch local server (default http://127.0.0.1:4173)
npm run play

# Run entrypoint self-check & HTTP verification
npm run hand-in
```

## Controls

| Input | Action |
| --- | --- |
| Click / Tap on Panel A or B | Spot a difference |
| `H` | Trigger a visual hint spotlight |
| `M` | Toggle procedural WebAudio sound |
| `1` – `4` | Jump to Scene 1–4 |
| `R` | Restart current scene |
| `Enter` / `Space` | Start game or advance to next scene |
| `Esc` | Return to title screen |

## License

MIT — see [LICENSE](./LICENSE).
