// waterSoil.js — moisture only. One pour is +1 moisture (max 3); the can
// holds six pours and refills free at the well. Moisture is what makes a
// crop grow, and it carries between days — see carryMoistureIntoNextDay().

import { CAN_CAPACITY } from './cropCatalog.js';

export function canWater(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return false;
  return state.can > 0 && bed.moisture < 3;
}

// Pour once on a bed. Returns true when water landed.
export function pourWater(state, bedIndex) {
  if (!canWater(state, bedIndex)) return false;
  const bed = state.beds[bedIndex];
  bed.moisture += 1;
  state.can -= 1;
  state.wateredToday += 1;
  state.selectedBed = bedIndex;
  return true;
}

// Refill the can at the well. Free, one click, full can.
export function refillCanAtWell(state) {
  state.can = CAN_CAPACITY;
  return true;
}

// Overnight rule: every bed loses 1 moisture. A bed that ends the day moist
// kept its crop growing; a bed at 0 stays dry and its crop stalls.
export function carryMoistureIntoNextDay(state) {
  for (const bed of state.beds) {
    if (bed.moisture > 0) bed.moisture -= 1;
  }
}

// Rain gives every bed +1 moisture for free (max 3).
export function rainSoaksBeds(state) {
  for (const bed of state.beds) {
    if (bed.moisture < 3) bed.moisture += 1;
  }
}

// Human label for the HUD: what the bed holds now, and what it holds tomorrow.
export function moistureLabel(bed) {
  const tomorrow = Math.max(0, bed.moisture - 1);
  return { line1: `MOISTURE ${bed.moisture}/3`, line2: `→ ${tomorrow}/3 TOMORROW` };
}
