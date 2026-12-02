// soilFertility.js — soil richness only, kept apart from moisture on
// purpose: water is a daily resource, soil is a season-long one. Harvesting
// depletes a bed one step; compost restores one step.

export const SOIL_STEPS = ['rich', 'good', 'poor'];

export function soilFactor(soil) {
  if (soil === 'rich') return 1;
  if (soil === 'good') return 0.9;
  return 0.75;
}

// Harvesting takes from the bed: rich soil becomes good, good becomes poor,
// poor stays poor until composted.
export function depleteSoilAfterHarvest(bed) {
  if (bed.soil === 'rich') bed.soil = 'good';
  else if (bed.soil === 'good') bed.soil = 'poor';
}

// One compost restores one soil step on one bed. Returns true when applied.
export function spreadCompost(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || state.compost <= 0) return false;
  if (bed.soil === 'rich') return false;
  bed.soil = bed.soil === 'poor' ? 'good' : 'rich';
  state.compost -= 1;
  return true;
}

// Plain-English persistence label for the HUD, two short lines.
export function soilLabel(bed) {
  if (bed.soil === 'rich') return { line1: 'SOIL RICH', line2: 'FULL PRICE' };
  if (bed.soil === 'good') return { line1: 'SOIL GOOD', line2: 'LAST HARVEST -1' };
  return { line1: 'SOIL POOR', line2: 'NEEDS COMPOST' };
}
