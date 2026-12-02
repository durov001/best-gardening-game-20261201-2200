# MARROWFIELD — One Season, Nine Beds

[![Bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/durov001/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/durov001/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**One season. Nine beds. The last light is the harvest.**

Marrowfield is a walled kitchen garden at the edge of a tidal marsh, kept by
Wren, a gardener in her seventies, through the last 28 days of the growing
season before the first frost. The frost is coming on a known date (Day 28),
and the marsh tide floods the low beds on fixed days (Days 7, 14 and 21) —
so every planting is a bet against two visible clocks: the calendar and the
tide chart.

## The game

- **Six crops, six schedules.** Radish (3 days, 12c), lettuce (5 days, 20c),
  bean (7 days, 35c), tomato (10 days, 60c), pumpkin (14 days, 110c) and
  melon (21 days, 200c). Fast crops pay now; slow crops pay big.
- **Water carries.** Each bed holds 0–3 moisture. A crop only grows on a day
  it ends moist, and moisture drains by 1 every night — so what you watered
  yesterday still matters this morning. Rain soaks every bed for free.
- **Soil carries.** Harvesting depletes a bed one step (rich → good → poor)
  and cuts its payout; compost restores it.
- **The tide.** On flood days the low beds (bottom row) lose 1 moisture at
  noon, and a mature crop left unharvested there is washed away — unless the
  bed stands on a mound (10c).
- **The Harvest Festival.** Day 21 pays **triple for pumpkins (330c)**. A
  pumpkin sown on Day 1 matures on Day 15 — hold it to the festival, or sell
  early for the plain price. Every bed is a bet.
- **Win the season.** The season ends at the first frost on Day 28. Final
  score is coins plus the festival bonus.

## How to play

1. **Plant:** pick a seed (keys 1–6 or click a seed slot), then click an
   empty bed.
2. **Water:** click a planted bed to pour. The can holds 6 pours; click the
   well (or the CAN box) to refill it free.
3. **Harvest:** click a READY crop — it pays out at once, with a festival
   bonus on Day 21 for pumpkins.
4. **End the day:** press Enter or click END DAY for the sunset summary,
   then the next morning begins. Rain, tide and festival days are all shown
   a day ahead, so no day is a surprise.

## Controls

| Input | Action |
|---|---|
| Mouse | Plant / water / harvest by clicking a bed; click seed slots, the well, END DAY |
| 1–6 | Select a seed |
| Space | Water the selected bed |
| E | Harvest the selected bed |
| Arrow keys / WASD | Move the selected bed |
| Enter | End the day / continue |
| P | Pause |
| M | Mute |

## Run it

Serve the `game/` folder from any static server and open `index.html`:

```sh
cd game
python3 -m http.server 8123
# open http://localhost:8123/
```

No build step, no network requests, no assets to download — all art is drawn
on canvas and all sound is synthesised with WebAudio.

Deterministic screenshots: `?shot=1&seed=1` is the Day 15 cover,
`?shot=2` the title screen, `?shot=3` the Day 7 tide morning and `?shot=4`
the Day 21 festival — the same scripted season, run through the real rules,
so every number on screen comes from one simulation.

## Structure

All source lives under `game/src/`, one job per file, named for what it does:

- `cropCatalog.js` — the six crops, prices and festival rules (single source of truth)
- `gardenState.js` — the nine beds, day counter, coins and inventories
- `plantSeed.js` — planting rules and the bed forecast
- `waterSoil.js` — watering and moisture carry between days
- `soilFertility.js` — soil depletion after harvest, compost
- `growCrops.js` — the daily growth step
- `harvestCrop.js` — harvesting and the festival payout
- `seasonCalendar.js` — the 28-day calendar, festival, frost, weather
- `tideFloods.js` — flood days, mounds, tide warnings
- `dayCycle.js` — morning, sunset summary, END DAY flow
- `renderGarden.js` — beds, crops, Wren and the watering can, particles
- `gardenHud.js` — the four HUD zones and the moment banner
- `input.js` — named actions for mouse and keyboard
- `audio.js` — synthesised WebAudio sounds
- `shots.js` — the deterministic scripted season behind the screenshots
- `main.js` — boot, game loop and screen flow

`main.ts` (repo root, Node 22, stdlib only) copies `game/` and `screenshots/`
into the output directory and writes `dossier.json` with `buildDossier` from
`vendor/makefun-game.ts`.

## License

MIT — see [LICENSE](LICENSE).

---
Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards
