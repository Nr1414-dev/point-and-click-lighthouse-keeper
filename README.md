# Penjaga Mercusuar — Point and Click Game

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Nr1414-dev/point-and-click-lighthouse-keeper/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Nr1414-dev/point-and-click-lighthouse-keeper/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete, original point-and-click game that plays offline in a desktop
browser from static files. You are the new keeper of an underwater temple
whose lighthouse has gone dark. Read the prasasti, light the candle with
your torch, drain the flooded hall, and return the lighthouse keeper's
spirit its stolen name — so the light can shine again.

## How to play

Serve `game/` with any static server and open `game/index.html`:

```sh
node serve.ts
# open http://localhost:8080
```

Click hotspots (glowing cyan frames) to interact, read dialogue, and pick
dialogue choices. Keys `1`–`3` activate hotspots, `Enter` picks the first
dialogue choice, `M` mutes the synthesized WebAudio sounds. No network is
used; all art is drawn with canvas primitives and all sound is synthesized.

## The story puzzles

1. **Read the prasasti** — it tells the order: candle first, then the water
   recedes, then the name returns.
2. **Light the candle** with the torch hidden behind the old book.
3. **Ring the bell** — the keeper's spirit answers, and it *remembers*
   whether you greeted it politely or rudely.
4. **Drain the water** with the lever, open the chest, take the stone key.
5. **Return the spirit's name** with the stone key — the lighthouse lights.

## Files

- `game/index.html` — entry point
- `game/src/main.js` — game loop, mouse/keyboard input
- `game/src/keeperState.js` — state, inventory, spirit memory flags
- `game/src/keeperScenes.js` — scene and hotspot data
- `game/src/keeperDialogue.js` — dialogue and story puzzles
- `game/src/keeperRender.js` — all canvas painting
- `game/src/keeperAudio.js` — synthesized WebAudio sounds
- `game/src/keeperShots.js` — deterministic `?shot=` presets for screenshots
- `main.ts` — the make.fun hand-in program (Node 22, stdlib only)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Screenshots

Four real renders of the game's own code live in `screenshots/`:
`1-cover.jpg` (cover), `2-play.jpg`, `3-recede.jpg`, `4-payoff.jpg`.

## License

MIT — see [LICENSE](LICENSE).
