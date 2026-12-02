// harvestCrop.js — harvesting turns a READY crop into coins at once. The
// payout is the market price on the bed's soil, tripled for pumpkins on
// festival day. Harvesting depletes the soil one step.

import { CROPS, calculateFestivalSalePrice, FESTIVAL_DAY } from './cropCatalog.js';
import { depleteSoilAfterHarvest } from './soilFertility.js';

export function canHarvest(state, bedIndex) {
  const bed = state.beds[bedIndex];
  return !!bed && !!bed.crop && bed.ready;
}

// Harvest one READY crop. Returns the coins paid, or 0 when nothing was ready.
export function harvestCrop(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!canHarvest(state, bedIndex)) return 0;
  const cropKey = bed.crop;
  const price = calculateFestivalSalePrice(cropKey, state.day, bed.soil);
  state.coins += price;
  state.harvest[cropKey] += 1;
  state.earned[cropKey] += price;
  state.harvestedToday += 1;
  state.earnedToday += price;
  if (state.day === FESTIVAL_DAY && cropKey === 'pumpkin') state.festivalPaid += price;
  depleteSoilAfterHarvest(bed);
  bed.crop = null;
  bed.growth = 0;
  bed.ready = false;
  state.selectedBed = bedIndex;
  return price;
}

// Festival-day payout preview for the decision card.
export function festivalPreview(state) {
  let count = 0;
  for (const bed of state.beds) {
    if (bed.crop === 'pumpkin' && (bed.ready || bed.growth >= CROPS.pumpkin.days - 7)) count += 1;
  }
  return count * 330;
}
