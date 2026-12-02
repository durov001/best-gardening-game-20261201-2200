// cropCatalog.js — the six crops of Marrowfield: schedule, price, seed cost.
// One table drives the seed hotbar, the market board, the festival forecast
// and every harvest payout, so no number on screen is typed twice.

export const FESTIVAL_DAY = 21;
export const FESTIVAL_CROP = 'pumpkin';
export const FESTIVAL_MULTIPLIER = 3;
export const SEASON_DAYS = 28;
export const FROST_DAY = 28;
export const FLOOD_DAYS = [7, 14, 21];
export const BED_COUNT = 9;
export const CAN_CAPACITY = 6;
export const MOUND_COST = 10;
export const COMPOST_COST = 8;

export const CROPS = {
  radish:  { name: 'RADISH',  days: 3,  price: 12,  seedCost: 4,  color: '#D94F4F', leaf: '#5E8C4A' },
  lettuce: { name: 'LETTUCE', days: 5,  price: 20,  seedCost: 6,  color: '#8FBF5A', leaf: '#6FA344' },
  bean:    { name: 'BEAN',    days: 7,  price: 35,  seedCost: 10, color: '#4E9B47', leaf: '#3E7D38' },
  tomato:  { name: 'TOMATO',  days: 10, price: 60,  seedCost: 16, color: '#E4572E', leaf: '#5E8C4A' },
  pumpkin: { name: 'PUMPKIN', days: 14, price: 110, seedCost: 30, color: '#E8821E', leaf: '#4E7D3A' },
  melon:   { name: 'MELON',   days: 21, price: 200, seedCost: 50, color: '#3FA34D', leaf: '#2F7D3A' },
};

export const CROP_ORDER = ['radish', 'lettuce', 'bean', 'tomato', 'pumpkin', 'melon'];

export function cropByKey(key) {
  return CROPS[key] || null;
}

// Festival price for a crop harvested on a given day: pumpkins pay triple
// on festival day only; every other harvest pays the plain market price.
export function calculateFestivalSalePrice(cropKey, day, soilStep) {
  const crop = CROPS[cropKey];
  if (!crop) return 0;
  const soilFactor = soilStep === 'rich' ? 1 : soilStep === 'good' ? 0.9 : 0.75;
  let value = crop.price * soilFactor;
  if (cropKey === FESTIVAL_CROP && day === FESTIVAL_DAY) value *= FESTIVAL_MULTIPLIER;
  return Math.round(value);
}

// The day a crop planted on plantDay becomes ready, counting watered days.
export function readyDayFor(cropKey, plantDay) {
  return plantDay + CROPS[cropKey].days;
}
