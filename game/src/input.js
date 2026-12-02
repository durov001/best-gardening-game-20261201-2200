// input.js — one input language: click to select, click to act. Named
// actions (selectSeed, waterBed, harvestBed, endDay, pause, mute) so the
// game reads actions, never raw keys. Mouse and keyboard route to the same
// actions; every action answers at once, nothing locks input.

import { CROP_ORDER } from './cropCatalog.js';
import { plantSeed } from './plantSeed.js';
import { pourWater, refillCanAtWell } from './waterSoil.js';
import { harvestCrop, canHarvest } from './harvestCrop.js';
import { bedRect, bedCenter, burstParticles } from './renderGarden.js';

export const ACTIONS = {
  selectSeed: 'selectSeed',
  waterBed: 'waterBed',
  harvestBed: 'harvestBed',
  plantBed: 'plantBed',
  endDay: 'endDay',
  pause: 'pause',
  mute: 'mute',
};

export function bedAtPoint(x, y) {
  for (let i = 0; i < 9; i++) {
    const r = bedRect({ row: Math.floor(i / 3), col: i % 3 });
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function wellAtPoint(x, y) {
  // The well sits at the bottom-right of the bed field.
  return x >= 1080 && x <= 1272 && y >= 462 && y <= 506;
}

// Click a bed: READY crop harvests, empty bed plants the selected seed,
// planted bed waters. One verb per click, decided by the bed's state.
export function actOnBed(state, bedIndex, sounds) {
  const bed = state.beds[bedIndex];
  if (!bed) return;
  state.selectedBed = bedIndex;
  const c = bedCenter(bed);
  if (bed.ready && canHarvest(state, bedIndex)) {
    const paid = harvestCrop(state, bedIndex);
    state.popups.push({ x: c.x, y: c.y - 20, text: `+${paid}c`, age: 0 });
    burstParticles(state, c.x, c.y, '#E8A93D', 14);
    state.shake = 0.25;
    if (sounds) sounds.harvest();
    return;
  }
  if (!bed.crop) {
    if (plantSeed(state, bedIndex, state.selectedSeed)) {
      burstParticles(state, c.x, c.y, '#7A9B5A', 10);
      if (sounds) sounds.plant();
    }
    return;
  }
  if (state.can === 0) {
    refillCanAtWell(state);
    if (sounds) sounds.refill();
    return;
  }
  if (pourWater(state, bedIndex)) {
    burstParticles(state, c.x, c.y + 20, '#2F6F6A', 8);
    if (sounds) sounds.water();
    maybeWateredBanner(state);
  }
}

// All nine beds moist: the moment banner fires on the final pour.
export function maybeWateredBanner(state) {
  const watered = state.beds.filter((b) => b.moisture > 0).length;
  if (watered >= 9 && !state.banner) {
    state.banner = {
      title: 'ALL NINE WATERED! 9/9',
      sub: 'EVERY BED WATERED TODAY · FESTIVAL PUMPKINS ON TRACK',
    };
    state.bannerAge = 0;
  }
}

export function handleKey(state, key, sounds, callbacks) {
  const k = key.toLowerCase();
  if (k >= '1' && k <= '6') {
    state.selectedSeed = CROP_ORDER[Number(k) - 1];
    return true;
  }
  if (k === ' ') {
    actOnBed(state, state.selectedBed, sounds);
    return true;
  }
  if (k === 'e') {
    const bed = state.beds[state.selectedBed];
    if (bed.ready) actOnBed(state, state.selectedBed, sounds);
    return true;
  }
  if (k === 'enter') {
    if (callbacks && callbacks.endDay) callbacks.endDay();
    return true;
  }
  if (k === 'p') {
    state.paused = !state.paused;
    return true;
  }
  if (k === 'm') {
    state.muted = !state.muted;
    if (sounds) sounds.setMuted(state.muted);
    return true;
  }
  if (k === 'arrowright' || k === 'd') {
    state.selectedBed = Math.min(8, state.selectedBed + 1);
    return true;
  }
  if (k === 'arrowleft' || k === 'a') {
    state.selectedBed = Math.max(0, state.selectedBed - 1);
    return true;
  }
  if (k === 'arrowdown' || k === 's') {
    state.selectedBed = Math.min(8, state.selectedBed + 3);
    return true;
  }
  if (k === 'arrowup' || k === 'w') {
    state.selectedBed = Math.max(0, state.selectedBed - 3);
    return true;
  }
  return false;
}
