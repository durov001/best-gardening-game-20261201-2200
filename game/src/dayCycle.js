// dayCycle.js — the day turn: morning banner, growth, moisture carry, the
// sunset summary, then the next morning. END DAY is always available, so
// the season can never soft-lock.

import { SEASON_DAYS, FROST_DAY, FESTIVAL_DAY } from './cropCatalog.js';
import { advanceGrowthForDay } from './growCrops.js';
import { carryMoistureIntoNextDay, rainSoaksBeds } from './waterSoil.js';
import { weatherForDay, isFloodDay } from './seasonCalendar.js';
import { applyTideFlood } from './tideFloods.js';

// Run one full day turn and open the sunset summary for that day.
export function finishDayAndShowSummary(state) {
  const weather = weatherForDay(state.day);
  const flood = isFloodDay(state.day);
  const washedAway = flood ? applyTideFlood(state) : [];
  const grown = advanceGrowthForDay(state);
  carryMoistureIntoNextDay(state);
  const summary = {
    day: state.day,
    weather: weather.label,
    flood,
    washedAway,
    grown,
    watered: state.wateredToday,
    harvested: state.harvestedToday,
    earned: state.earnedToday,
    planted: state.plantedToday,
    coins: state.coins,
    nextWeather: state.day < SEASON_DAYS ? weatherForDay(state.day + 1) : null,
    nextFlood: state.day < SEASON_DAYS ? isFloodDay(state.day + 1) : false,
  };
  state.summary = summary;
  if (state.day >= FROST_DAY) {
    state.screen = 'frost';
  } else if (state.day === FESTIVAL_DAY) {
    state.screen = 'festival';
  } else {
    state.screen = 'summary';
  }
  return summary;
}

// Start the next morning: counters reset, the can refills, rain soaks the beds.
export function startMorning(state) {
  if (state.day >= SEASON_DAYS) return false;
  state.day += 1;
  state.can = 6;
  state.wateredToday = 0;
  state.harvestedToday = 0;
  state.earnedToday = 0;
  state.plantedToday = 0;
  state.banner = null;
  state.popups = [];
  if (weatherForDay(state.day).kind === 'rain') rainSoaksBeds(state);
  state.screen = 'play';
  return true;
}
