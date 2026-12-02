# Marigold Row — prep notes

**One line:** a quiet, complete browser gardening game — twelve raised beds, four seasons of ten days,
one year to turn seeds into coins — written from scratch in plain canvas JavaScript, no network at all.

## What the judge sees first

`game/` opens on a title card over the working garden, then plays in one screen: the day and season in
the top bar, the season's ten days plus the year's four chips in a calendar card, twelve beds of crops
at four growth stages, a seed tin with six packets and six buy buttons, the watering can's eight-pour
gauge, today's crate and its price at the cart, the rain barrel, an action row, and one line of the
garden's log.

## How to play

- **Mouse:** click a bed to choose it; click a ripe bed to pick it, a dry one to water it. Click a seed
  card (or its `+Nc` button) to choose or buy; click the barrel to refill; click an action button.
- **Keys:** `E` plant · `R` water · `F` pick · `C` compost · `Q` refill can · `Space` end day / advance
  a card · `N`/`B` next/previous bed · `Z X A S D W` choose seed · `P` pause note.
- A year is 40 days. The cart buys the crate at dusk; the goal is **1,800 coins** by the year's end
  (the verdict line breaks at 1,100 / 1,800 / 2,400).

## Where the depth is

- **Water and fertility persist across days.** Each night a bed drinks what its soil holds: wet soil
  gives a whole day's growth, half-dry a half, dry a quarter. Rain soaks beds at dawn for free, sun
  dries them faster.
- **Fertility is a second currency.** Harvesting and planting spend it; fallow beds recover slowly;
  compost spends a day's energy to buy it back. Below a threshold a bed grows 30% slower.
- **Seasonal windows with real trade-offs.** Each crop names the seasons it pays a 35% bonus in, and
  has a fixed day count: radish 2 days but 10c, pumpkin 7 days but 82c and Autumn only. Sow a late crop
  too near the season's end and the fruit does not ripen before the year closes.
- **Energy (14/day) and can (8 pours/day) make the day a budget,** so the interesting decision is which
  four things to do, not how fast to click. Tomatoes regrow, so a bed can keep paying.
- The **autopilot** in `game/src/gardener.js` plays the same rules to a 2,700–3,100 coin year, which is
  what the screenshot scenes are built from.

## Source structure (one job per file)

```
game/index.html          canvas, aria-live status, module entry
game/src/main.js         boot, the 1/60 s loop, input → actions, ?seed= / ?shot=
game/src/config.js       the whole tuning table: crops, seasons, soil, energy, palette
game/src/random.js       seeded mulberry32
game/src/weather.js      the year's calendar (40 days, one weather each), season names
game/src/garden.js       the rules: plant, water, harvest, compost, refill, buy, endDay, score
game/src/gardener.js     an autopilot policy over those rules (used to stage screenshots)
game/src/layout.js       every box, card and hit-test on the 1280×720 field
game/src/input.js        keyboard map and pointer → field coordinates
game/src/painter.js      the pen: shared text/card/outline verbs
game/src/topbar.js       day, season, weather tile, coins, energy pips
game/src/calendar.js     the season's ten days and the year's four chips
game/src/beds.js         lawn, the twelve beds, crops by stage, soil gauges, the held can
game/src/seedtin.js      the six seed cards and their buy buttons
game/src/panel.js        seed tin column, can gauge, crate + cart price, rain barrel
game/src/actions.js      the action row and the log line
game/src/screens.js      title card, night's cart summary, year's end
game/src/art.js          every drawn thing: crops by stage, can, glove, drops, sun, cloud, marigold
game/src/render.js       assembly only: the canvas, the field scale, the paint order
game/src/shots.js        the ?shot= scenes (real rules played forward, then dressed)
```

Nothing is fetched: no `fetch`, no `Worker`, no external URL, no web fonts — just module files and one
canvas.

## Screenshots (all real headless-Chrome renders of the game's own code)

| file | scene | shows |
| --- | --- | --- |
| `1-cover.jpg` | `?shot=autumn&seed=1` | Autumn beds with pumpkins and sunflowers at all four stages, the can tilted over bed 5, rain on the calendar |
| `2-spring.jpg` | `?shot=spring&seed=1` | Spring lettuce and tomatoes, half-full crate, seed tin, calendar with the season's days |
| `3-summer.jpg` | `?shot=summer&seed=1` | Summer tomatoes and sunflowers, dry and wet beds side by side, energy partly spent |
| `4-dusk-cart.jpg` | `?shot=summary&seed=1` | The night's cart panel over the garden: 3 sunflowers + 7 pumpkins sold for 996c |

Each is 1280×720 JPEG, 77–131 KiB (limit 256 KiB), long side 1280, short side 720. The cover is first
by name. Scenes are deterministic (`?seed=1`) and are staged by playing the real rules forward, so
nothing in a frame is a state the garden could not reach.

## Checks run

- `node dev/playtest.mjs` — drives the real page over CDP: title announced "Marigold Row", gate opened,
  sow + water, day rolled to a cart summary, seed-card click selected a crop. Zero console errors.
- `node dev/sim.mjs 1,2,3` — a full year on the autopilot: finals 2892 / 2728 / 3116 coins.
- `node dev/features.mjs` — pixel checks per frame (can blue, paper cards, ripe red, marigold accents,
  crate, calendar cells) all pass on the three play frames.
- `node dev/beds.mjs` — per-bed coverage: bed 1 and 6 ripe ≈24%, mixed greens elsewhere, so growth
  stages and wet/dry soil both read.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` — exit 0; `out/dossier.json` 736,825 bytes, text 96,683 bytes,
  4 images, 20 game files; `out/game` byte-identical to `game/`.
- `vendor/makefun-game.ts` untouched: sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`.

`dev/` is throwaway tooling (CDP screenshot driver, simulator, pixel probes) and is **not** copied into
`/output`; only `game/`, `screenshots/` and `dossier.json` are.

## Not done, on purpose

Nothing is committed, bundled or submitted. `LICENSE` was restored to its committed state after the
copy, and no file outside this entry directory was modified.
