# Twinlight — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/toodee06/twinlight-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/toodee06/twinlight-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Twinlight shows you the same picture twice. One of the twins is hiding small changes: a lantern that changed colour, a cat that was not there before, a clock telling a different time. Your job is to find every change before the clock runs out.

There are six hand painted scenes to work through, from a harbor at dawn to a lantern lit night market, a coral reef, a forest camp, an observatory hill and an autumn village. Together they hide 54 differences. Every scene is drawn entirely in code on a canvas, so the game needs no image files, no fonts and no libraries, and it makes no network requests while you play. The sounds are synthesized in the browser too.

## How to play

Pick a scene from the level map. The two pictures sit side by side, and the counter at the top always tells you how many differences you have found and how many remain. Click either picture where you spot a change. A ring marks the spot on both pictures, and a correct find earns points. Finding several in a row builds a streak that makes each next find worth more.

Careful clicks matter. A wrong click costs 25 points and 5 seconds, and it breaks your streak. Each scene gives you three hints, and a hint pulses golden rings around one difference that is still hiding, for a cost of 40 points. Finishing a scene earns a time bonus for every second left on the clock, plus a star rating based on how cleanly you played. Finish a scene to unlock the next one, and try to collect all 18 stars.

The magnifier loupe follows your mouse and shows a true zoom of the picture underneath, which helps with the smaller details. You can switch it off whenever you prefer a clean view.

## Controls

| Input | What it does |
| --- | --- |
| Mouse click | Mark a difference in either picture |
| Arrow keys or WASD | Move the crosshair |
| Enter or Space | Mark at the crosshair |
| Tab | Switch the crosshair to the other picture |
| H | Use a hint |
| Z | Toggle the magnifier loupe |
| M | Sound on or off |
| Esc or P | Pause, or close the help overlay |
| R | Restart the level |
| 1 to 6 | Start that scene from the level map |

## Screenshots

| | |
| --- | --- |
| ![Lantern Night Market, four of nine differences found](screenshots/1-cover-market.jpg) | ![Harbor at Dawn, with a hint pulsing on the lighthouse](screenshots/2-harbor-hint.jpg) |
| ![The Coral Reef, magnifier loupe over the octopus](screenshots/3-reef-loupe.jpg) | ![Autumn Village, the final scene](screenshots/4-village-finale.jpg) |

## Running it

The game is plain static files with no build step. Any static file server works, and the repository includes a tiny one:

```sh
node serve.ts
# then open http://localhost:8080
```

Add `?seed=7` to the address to change the decorative details such as stars and bubbles. The differences themselves are fixed by hand, so a seed can never make a scene unfair. The `?shot=` staging used for the screenshots above lives in `game/src/shots.js`.

## Checking the game logic

`tools/simulate.mjs` plays the game headlessly using the same scene data and engine as the browser version. It checks that every difference sits inside its picture with a fair click radius, that differences are well separated from each other, that perfect play finishes every scene, and that wrong clicks, hints, streaks, stars, the clock and campaign unlocking all behave.

```sh
node tools/simulate.mjs
```

Latest run:

```text
Harbor at Dawn: 9 differences, min separation 92px, perfect score 1875, 3 stars
Lantern Night Market: 9 differences, min separation 85px, perfect score 1935, 3 stars
The Coral Reef: 9 differences, min separation 122px, perfect score 1935, 3 stars
Forest Camp: 8 differences, min separation 65px, perfect score 1805, 3 stars
Observatory Hill: 9 differences, min separation 96px, perfect score 1995, 3 stars
Autumn Village: 10 differences, min separation 105px, perfect score 2245, 3 stars
Campaign: total score 11790, stars 18 of 18

PASS: 399 checks across 6 scenes and 54 differences.
```

## Layout

```text
game/index.html        the page shell
game/src/config.js     stage layout and tuning numbers
game/src/scenes.js     the six scenes and their 54 differences, as data
game/src/art.js        every picture, painted in code
game/src/engine.js     pure game rules, shared with the simulation
game/src/render.js     pictures, markers, counter, loupe and overlays
game/src/ui.js         panels, buttons and the fixed control layout
game/src/input.js      pointer and keyboard geometry
game/src/audio.js      synthesized sound effects
game/src/shots.js      screenshot staging
game/src/rng.js        seeded decoration only
game/src/main.js       canvas, frame loop and wiring
tools/simulate.mjs     headless checks
serve.ts               a tiny local static server
main.ts                hands the game and screenshots in for judging
```

## License

MIT. See [LICENSE](LICENSE).

Built for the [make.fun spot the difference bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400).
