// tideFloods.js — the marsh tide. Flood days are fixed (7, 14, 21) and shown
// on the calendar from Day 1, so a flood is a decision, never a surprise.
// At noon the low beds (bottom row) lose 1 moisture; a mature crop left
// unharvested on a low bed without a mound is washed away.

import { FLOOD_DAYS, MOUND_COST } from './cropCatalog.js';
import { isFloodDay } from './seasonCalendar.js';

// Raise one low bed on a mound (10c, one time). Mounds protect mature crops.
export function raiseMound(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || bed.mound) return false;
  if (bed.row !== 2) return false;
  if (state.coins < MOUND_COST) return false;
  state.coins -= MOUND_COST;
  bed.mound = true;
  state.moundsBought += 1;
  return true;
}

// Apply the noon flood. Returns the beds that lost a mature crop.
export function applyTideFlood(state) {
  if (!isFloodDay(state.day)) return [];
  const washedAway = [];
  for (const bed of state.beds) {
    if (bed.row !== 2) continue;
    if (bed.moisture > 0) bed.moisture -= 1;
    if (bed.ready && !bed.mound) {
      washedAway.push(bed.index);
      bed.crop = null;
      bed.growth = 0;
      bed.ready = false;
    }
  }
  return washedAway;
}

export function floodDaysList() {
  return FLOOD_DAYS.slice();
}
