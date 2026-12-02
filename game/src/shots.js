// shots.js — deterministic shot states and the day-by-day truth table.
// One scripted season, run through the real rules (plantSeed, pourWater,
// harvestCrop, finishDayAndShowSummary), produces every shot. No number on
// screen is typed by hand: the HUD reads the simulated state, and the
// truth table below is what the banner and chip strings are diffed against.
//
// The season script (planted Day 1, watered every day):
//   Day 1:  radish 0,1 · lettuce 2,3 · bean 4 · pumpkin 5,6,7 · tomato 8
//   Day 4:  harvest radish 0,1 · replant radish 0,1
//   Day 6:  harvest lettuce 2,3 · replant lettuce 2,3
//   Day 7:  harvest radish 0,1 · plant tomato 0,1 · mounds on beds 6,7 (tide)
//   Day 8:  harvest bean 4 · plant radish 4
//   Day 11: harvest radish 4, lettuce 2,3, tomato 8 · replant radish 4,
//           lettuce 2,3, tomato 8
//   Day 14: harvest radish 4 · water all 9 (bed 4 left empty overnight)
//   Day 15: plant radish 4 fresh (SEED on the cover) · water all 9 (COVER — pumpkins mature, three READY in beds)
//   Day 16: harvest lettuce 2,3 · replant radish 2,3
//   Day 17: harvest tomato 0,1 · plant lettuce 0,1 (the Day-15 radish
//           in bed 4 is not ready until Day 18, so it is harvested and
//           replaced one day later than in the V1 script)
//   Day 18: harvest radish 4 · plant bean 4 · water all 9
//   Day 19: harvest radish 2,3 · plant bean 2,3
//   Day 21: water all 9 · harvest pumpkin 5 at x3 (FESTIVAL)

import { newGardenState } from './gardenState.js';
import { plantSeed } from './plantSeed.js';
import { pourWater, refillCanAtWell } from './waterSoil.js';
import { harvestCrop } from './harvestCrop.js';
import { raiseMound } from './tideFloods.js';
import { finishDayAndShowSummary, startMorning } from './dayCycle.js';

const SCRIPT = {
  1: [['plant', 0, 'radish'], ['plant', 1, 'radish'], ['plant', 2, 'lettuce'],
      ['plant', 3, 'lettuce'], ['plant', 4, 'bean'], ['plant', 5, 'pumpkin'],
      ['plant', 6, 'pumpkin'], ['plant', 7, 'pumpkin'], ['plant', 8, 'tomato'],
      ['waterAll']],
  2: [['waterAll']],
  3: [['waterAll']],
  4: [['harvest', 0], ['harvest', 1], ['plant', 0, 'radish'], ['plant', 1, 'radish'], ['waterAll']],
  5: [['waterAll']],
  6: [['harvest', 2], ['harvest', 3], ['plant', 2, 'lettuce'], ['plant', 3, 'lettuce'], ['waterAll']],
  7: [['harvest', 0], ['harvest', 1], ['plant', 0, 'tomato'], ['plant', 1, 'tomato'],
      ['mound', 6], ['mound', 7], ['waterAll']],
  8: [['harvest', 4], ['plant', 4, 'radish'], ['waterAll']],
  9: [['waterAll']],
  10: [['waterAll']],
  11: [['harvest', 4], ['harvest', 2], ['harvest', 3], ['harvest', 8],
       ['plant', 4, 'radish'], ['plant', 2, 'lettuce'], ['plant', 3, 'lettuce'],
       ['plant', 8, 'tomato'], ['waterAll']],
  12: [['waterAll']],
  13: [['waterAll']],
  14: [['harvest', 4], ['waterAll']],
  15: [['plant', 4, 'radish'], ['waterAll']],
  16: [['harvest', 2], ['harvest', 3], ['plant', 2, 'radish'], ['plant', 3, 'radish'], ['waterAll']],
  17: [['harvest', 0], ['harvest', 1], ['plant', 0, 'lettuce'], ['plant', 1, 'lettuce'], ['waterAll']],
  18: [['harvest', 4], ['plant', 4, 'bean'], ['waterAll']],
  19: [['harvest', 2], ['harvest', 3], ['plant', 2, 'bean'], ['plant', 3, 'bean'], ['waterAll']],
  20: [['waterAll']],
  21: [['waterAll'], ['harvest', 5]],
};

// Water every bed once (refilling at the well when the can runs dry).
export function waterAllBeds(state) {
  for (let i = 0; i < 9; i++) {
    if (state.can === 0) refillCanAtWell(state);
    pourWater(state, i);
  }
}

function runDayActions(state, day) {
  for (const action of SCRIPT[day] || []) {
    if (action[0] === 'plant') plantSeed(state, action[1], action[2]);
    else if (action[0] === 'harvest') harvestCrop(state, action[1]);
    else if (action[0] === 'mound') raiseMound(state, action[1]);
    else if (action[0] === 'waterAll') waterAllBeds(state);
  }
}

// Run the scripted season up to targetDay and leave the state mid-play on
// that morning (actions done, day not yet ended).
export function runSeasonTo(targetDay) {
  const state = newGardenState();
  for (let day = 1; day <= targetDay; day++) {
    state.day = day;
    runDayActions(state, day);
    if (day < targetDay) {
      finishDayAndShowSummary(state);
      startMorning(state);
    }
  }
  state.screen = 'play';
  return state;
}

// The truth table: one row per day — planted, watered, grown, harvested —
// straight from the simulation, for diffing banner/chip/label strings.
export function truthTable() {
  const state = newGardenState();
  const rows = [];
  for (let day = 1; day <= 21; day++) {
    state.day = day;
    const before = JSON.stringify(state.harvest);
    runDayActions(state, day);
    const grown = state.beds.map((b) => (b.crop ? `${b.crop}:${b.growth}` : 'empty')).join(' ');
    rows.push({
      day,
      coins: state.coins,
      harvest: { ...state.harvest },
      earned: { ...state.earned },
      beds: grown,
      wateredToday: state.wateredToday,
      changed: before !== JSON.stringify(state.harvest),
    });
    if (day < 21) {
      finishDayAndShowSummary(state);
      startMorning(state);
    }
  }
  return rows;
}

// Shot 1 = cover (Day 15, mid-pour, ALL NINE WATERED 9/9). Day 15, not
// Day 14: pumpkins planted Day 1 mature on Day 15, so the cover shows
// three READY pumpkins glowing in the beds — and still zero pumpkins in
// the harvest inventory, because the earliest harvest is Day 15 itself.
// Shot 2 = title screen. Shot 3 = Day 7 tide morning.
// Shot 4 = Day 21 festival, mid-play payoff (one pumpkin sold at x3,
// two still READY, seven days to frost — not a season-over screen).
export function buildShotState(shot) {
  if (shot === 2) {
    const state = newGardenState();
    state.screen = 'title';
    return state;
  }
  if (shot === 3) {
    const state = runSeasonTo(7);
    state.selectedBed = 6;
    state.banner = {
      title: 'THE TIDE COMES AT NOON',
      sub: 'LOW BEDS ON MOUNDS · RAIN SOAKED EVERY BED',
    };
    return state;
  }
  if (shot === 4) {
    const state = runSeasonTo(21);
    state.selectedBed = 6;
    // +330c popup floats over the harvested pumpkin's own bed (bed 5,
    // empty after the festival sale), mid-bed: clear of the EMPTY BED
    // label at the top and the moisture row at the bottom.
    const c = { x: 932, y: 366 };
    state.popups.push({ x: c.x, y: c.y, text: '+330c', age: 0 });
    state.banner = {
      title: 'FESTIVAL ×3 PAID — 330c',
      sub: 'TWO PUMPKINS STILL READY · 7 DAYS TO FROST',
    };
    return state;
  }
  // Default: shot 1, the cover.
  const state = runSeasonTo(15);
  state.selectedBed = 6;
  state.banner = {
    title: 'ALL NINE WATERED! 9/9',
    sub: 'EVERY BED WATERED TODAY · FESTIVAL PUMPKINS ON TRACK',
  };
  return state;
}
