// growCrops.js — the daily growth step. A crop banks one day of growth for
// every day it ends moist; a dry day stalls it. Growth runs before the
// moisture drain, so a bed watered today grows tonight.

import { CROPS } from './cropCatalog.js';

export function advanceGrowthForDay(state) {
  let grown = 0;
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    if (bed.moisture <= 0) continue;
    const crop = CROPS[bed.crop];
    if (bed.growth < crop.days) {
      bed.growth += 1;
      grown += 1;
    }
    if (bed.growth >= crop.days) bed.ready = true;
  }
  return grown;
}

// How many beds stalled today for want of water — shown in the day summary.
export function stalledBedCount(state) {
  return state.beds.filter((b) => b.crop && !b.ready && b.moisture <= 0).length;
}
