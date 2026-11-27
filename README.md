# Gobble Dash — Thanksgiving Escape

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/zhousuai08/turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/zhousuai08/turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Thanksgiving morning. The farmer is coming for you, Gobbles — run the
farmyard, the barn and the kitchen, and make it to the forest. Do not become
dinner. Four screenshots in `screenshots/` show the title screen, a run in
play, the farmer closing in, and the escape.

## How to play

Serve `game/` with any static server and open `game/index.html` in a desktop
browser. No network, no build step, no libraries.

- **SPACE / ↑ / W / click** — jump (press again in mid-air for a double jump)
- **↓ / S** — duck and slide under low beams; in mid-air it is a fast dive
- **H near a haystack** — hide from the farmer while he searches
- **P** — pause, **M** — mute

Jump the fences, hay bales, rolling pins, carving knives and ovens. Duck the
low beams. Jump the flame grates while their flame is up. Grab corn for
points — and for a little distance on the farmer, who gains on you every
second you run clean. Stumble and he gains a lot. Three lives: lose them all,
or let him catch up, and you are caught. Cover 3,000 m through the farmyard,
the barn and the kitchen to escape to the forest.

## What is in here

- `game/index.html`, `game/style.css` — the page and its style
- `game/src/config.js` — every tuning number, stage and colour
- `game/src/random.js` — the seeded random generator
- `game/src/input.js` — keyboard and mouse input
- `game/src/world.js` — the simulation: turkey, farmer, obstacles, stages
- `game/src/audio.js` — synthesised WebAudio sound, no audio files
- `game/src/render.js` — all the drawing: turkey, farmer, farm, barn, kitchen
- `game/src/shots.js` — the staged screenshot scenes and their autopilot
- `game/src/main.js` — the game loop and the title, play and end screens
- `main.ts` — hands the game in with the vendored make.fun library
- `screenshots/` — four real renders of the game itself
