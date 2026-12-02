// gardenState.js — the single source of truth for a Marrowfield season.
// Every bed, coin, seed and harvest count lives here; every other module
// reads this state and no module keeps a second copy of it.

import { BED_COUNT, CAN_CAPACITY } from './cropCatalog.js';

export function newGardenState() {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i++) {
    beds.push({
      index: i,
      row: Math.floor(i / 3),
      col: i % 3,
      crop: null,          // crop key or null when the bed is empty
      plantDay: 0,         // day the current crop was planted
      growth: 0,           // watered days banked toward maturity
      moisture: 0,         // 0..3, carries between days
      soil: 'rich',        // rich -> good -> poor, depleted by harvest
      mound: false,        // raised bed: survives the tide
      ready: false,
    });
  }
  return {
    day: 1,
    coins: 150,
    can: CAN_CAPACITY,
    compost: 2,
    beds,
    seeds: { radish: 12, lettuce: 8, bean: 6, tomato: 4, pumpkin: 4, melon: 2 },
    harvest: { radish: 0, lettuce: 0, bean: 0, tomato: 0, pumpkin: 0, melon: 0 },
    earned: { radish: 0, lettuce: 0, bean: 0, tomato: 0, pumpkin: 0, melon: 0 },
    wateredToday: 0,
    harvestedToday: 0,
    earnedToday: 0,
    plantedToday: 0,
    moundsBought: 0,
    festivalPaid: 0,
    banner: null,          // { title, sub } moment banner, cleared on next action
    bannerAge: 0,
    popups: [],            // { x, y, text, age } floating coin popups
    particles: [],         // { x, y, vx, vy, age, color, size }
    selectedSeed: 'radish',
    selectedBed: 4,
    paused: false,
    muted: false,
    screen: 'title',       // title | play | summary | festival | frost
    summary: null,
    shake: 0,
  };
}

export function emptyBedCount(state) {
  return state.beds.filter((b) => !b.crop).length;
}

export function wateredBedCount(state) {
  return state.beds.filter((b) => b.moisture > 0).length;
}

export function readyBedCount(state) {
  return state.beds.filter((b) => b.ready).length;
}

export function totalHarvested(state) {
  return Object.values(state.harvest).reduce((a, b) => a + b, 0);
}

export function totalEarned(state) {
  return Object.values(state.earned).reduce((a, b) => a + b, 0);
}

// Growth stage 0..3 from banked watered days vs the crop's schedule:
// seed, sprout, growing, mature. A mature crop is READY.
export function stageOf(bed, cropDays) {
  if (!bed.crop) return -1;
  if (bed.growth >= cropDays) return 3;
  const frac = bed.growth / cropDays;
  if (frac <= 0) return 0;
  if (frac < 0.45) return 1;
  return 2;
}
