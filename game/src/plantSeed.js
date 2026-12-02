// plantSeed.js — planting rules: a seed goes into an empty bed, the sprout
// pops at once, and the bed remembers the planting day for its forecast.

import { CROPS } from './cropCatalog.js';

export function canPlant(state, bedIndex, cropKey) {
  const bed = state.beds[bedIndex];
  if (!bed || bed.crop) return false;
  if (!CROPS[cropKey]) return false;
  return (state.seeds[cropKey] || 0) > 0;
}

// Plant one seed. Returns true when the bed took the seed.
export function plantSeed(state, bedIndex, cropKey) {
  if (!canPlant(state, bedIndex, cropKey)) return false;
  const bed = state.beds[bedIndex];
  bed.crop = cropKey;
  bed.plantDay = state.day;
  bed.growth = 0;
  bed.ready = false;
  state.seeds[cropKey] -= 1;
  state.plantedToday += 1;
  state.selectedBed = bedIndex;
  return true;
}

// Days left until this bed's crop is ready, counting only watered days.
export function daysLeftForBed(bed) {
  if (!bed.crop) return 0;
  return Math.max(0, CROPS[bed.crop].days - bed.growth);
}

// Short forecast for the decision card: two short lines that fit the rail.
// { line1, line2 } — e.g. READY DAY 15 / HOLD TO FESTIVAL · 330c.
export function forecastForBed(bed, day) {
  if (!bed.crop) return { line1: 'EMPTY BED', line2: 'PLANT A SEED' };
  const crop = CROPS[bed.crop];
  if (bed.ready) {
    if (bed.crop === 'pumpkin' && day === 21) return { line1: 'READY NOW', line2: 'FESTIVAL 330c' };
    return { line1: 'READY NOW', line2: `${crop.price}c` };
  }
  const readyDay = day + daysLeftForBed(bed);
  if (bed.crop === 'pumpkin' && readyDay <= 21) {
    return { line1: `READY DAY ${readyDay}`, line2: 'HOLD · 330c' };
  }
  return { line1: `READY DAY ${readyDay}`, line2: `${crop.price}c` };
}
