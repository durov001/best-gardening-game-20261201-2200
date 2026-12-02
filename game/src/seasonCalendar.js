// seasonCalendar.js — the 28-day season: frost on Day 28, festival on Day 21,
// floods on Days 7, 14 and 21. Weather is fixed per day so the same season
// plays the same way every time.

import { SEASON_DAYS, FESTIVAL_DAY, FROST_DAY, FLOOD_DAYS } from './cropCatalog.js';

export function isFloodDay(day) {
  return FLOOD_DAYS.includes(day);
}

export function isFestivalDay(day) {
  return day === FESTIVAL_DAY;
}

export function daysToFrost(day) {
  return Math.max(0, FROST_DAY - day);
}

export function daysToFestival(day) {
  return Math.max(0, FESTIVAL_DAY - day);
}

// Deterministic weather: rain soaks the beds free, cloud is mild, sun dries.
export function weatherForDay(day) {
  if ([3, 7, 11, 18, 25].includes(day)) return { kind: 'rain', label: 'RAIN', icon: '🌧' };
  if ([5, 13, 19, 26].includes(day)) return { kind: 'cloud', label: 'CLOUD', icon: '☁' };
  return { kind: 'sun', label: 'SUN', icon: '☀' };
}

// One calendar cell per day: past days ticked, today ringed, festival gold,
// flood days blue, frost day white.
export function calendarCells(day) {
  const cells = [];
  for (let d = 1; d <= SEASON_DAYS; d++) {
    cells.push({
      day: d,
      past: d < day,
      today: d === day,
      festival: d === FESTIVAL_DAY,
      flood: FLOOD_DAYS.includes(d),
      frost: d === FROST_DAY,
    });
  }
  return cells;
}

// Three-day forecast strip for the top band.
export function forecastStrip(day) {
  const out = [];
  for (let d = day; d <= Math.min(day + 2, SEASON_DAYS); d++) {
    out.push({ day: d, weather: weatherForDay(d), flood: isFloodDay(d) });
  }
  return out;
}
