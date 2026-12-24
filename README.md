# Lantern Vale — Chart the Ember Road

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/shincanx/lantern-vale-ember-road/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/shincanx/lantern-vale-ember-road/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An original open world game built for the make.fun bounty
[best-open-world-game-20261224-0000](https://make.fun/bounty/best-open-world-game-20261224-0000):
cross a hand-drawn vale of meadows, pine forest, a mirror lake, wheat
fields, dunes, a cinder canyon and a snowy shrine — on foot or on
horseback — and light every lantern before the festival.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step.

- **WASD / arrow keys** — walk the vale
- **Click** — set a waypoint; she walks the route for you
- **Shift** — sprint on foot, gallop on horseback (watch stamina)
- **E** — interact: light braziers, ring bells, saddle the horse
- **M** — full map of Lantern Vale with landmarks and your route
- **R** — after the festival, chart the Ember Road again

Follow the gold trail, compass and minimap through five quests:
light the Emberwick brazier, gather three star shards around Mirror
Lake, ring the Pinewatch Tower bell, ride the Ember Road to Sunspill
Oasis, then cross Cinder Gate and kindle the Frostpeak Shrine.

## Layout

- `game/` — the static game (canvas, ES modules, no dependencies)
  - `game/src/world-data.js` — biomes, roads, landmarks, quests
  - `game/src/world-gen.js` — seeded scatter of trees, rocks, villagers
  - `game/src/render-world.js` — terrain, water, roads, buildings
  - `game/src/render-actors.js` — traveller, horse, villagers, sheep
  - `game/src/hud.js` — quest panel, compass, minimap, full map
  - `game/src/main.js` — game loop, input, movement, quest logic
- `screenshots/` — real renders of the game (first is the cover)
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to the
  output folder and writes `dossier.json` via `vendor/makefun-game.ts`

Run the hand-in locally with `MAKEFUN_OUTPUT_DIR=out node main.ts`.

## License

MIT — see `LICENSE`.
