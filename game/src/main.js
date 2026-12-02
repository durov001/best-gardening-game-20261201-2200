// main.js — boot, game loop and screen flow for MARROWFIELD.
// Screens: title -> play -> summary (each day) -> festival (Day 21)
// -> frost (Day 28, season over). Shot mode (?shot=N&seed=1) builds a
// deterministic state and freezes it, so screenshots are reproducible.

import { newGardenState } from './gardenState.js';
import { buildShotState } from './shots.js';
import { drawBed, drawWrenWithCan, drawEffects, stepEffects, FIELD } from './renderGarden.js';
import { drawTopBand, drawCalendarBand, drawGoalsRail, drawDecisionCard, drawBottomBand, drawMomentBanner } from './gardenHud.js';
import { actOnBed, handleKey, bedAtPoint, wellAtPoint } from './input.js';
import { createGardenAudio } from './audio.js';
import { finishDayAndShowSummary, startMorning } from './dayCycle.js';
import { CROP_ORDER, CROPS } from './cropCatalog.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const sounds = createGardenAudio();

const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
const shotMode = shotParam !== null;
let state = shotMode ? buildShotState(Number(shotParam) || 1) : newGardenState();
window.__marrowfield = state;

function drawBackground() {
  // Dusk sky over the marsh, sage ground under the beds, a low fence.
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, '#E8A93D');
  sky.addColorStop(0.5, '#D98E4A');
  sky.addColorStop(1, '#7A9B5A');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 114, 1280, 442);
  ctx.fillStyle = '#6E8A4E';
  ctx.fillRect(200, 114, 880, 442);
  // Marsh water along the bottom edge of the field.
  ctx.fillStyle = '#2F6F6A';
  ctx.fillRect(200, 536, 880, 20);
  ctx.fillStyle = 'rgba(246,238,220,0.5)';
  for (let x = 220; x < 1080; x += 60) {
    ctx.fillRect(x, 544, 30, 3);
  }
  // Fence posts across the top of the field.
  ctx.fillStyle = '#7A5A3A';
  for (let x = 220; x <= 1060; x += 70) {
    ctx.fillRect(x, 116, 8, 26);
  }
  ctx.fillRect(200, 128, 880, 6);
}

function drawPlay() {
  drawBackground();
  drawTopBand(ctx, state);
  drawCalendarBand(ctx, state);
  drawGoalsRail(ctx, state);
  for (const bed of state.beds) drawBed(ctx, state, bed);
  drawWrenWithCan(ctx, state, true);
  drawDecisionCard(ctx, state);
  drawBottomBand(ctx, state);
  drawMomentBanner(ctx, state);
  drawEffects(ctx, state);
  drawEndDayButton();
}

function drawEndDayButton() {
  ctx.fillStyle = '#E8A93D';
  ctx.beginPath();
  ctx.roundRect(8, 500, 192, 44, 10);
  ctx.fill();
  ctx.strokeStyle = '#3A2E3F';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#3A2E3F';
  ctx.font = 'bold 22px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('END DAY ⏎', 104, 530);
}

function drawTitle() {
  drawBackground();
  ctx.fillStyle = 'rgba(58,46,63,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F6EEDC';
  ctx.font = 'bold 96px Verdana, sans-serif';
  ctx.fillText('MARROWFIELD', 640, 220);
  ctx.fillStyle = '#E8A93D';
  ctx.font = 'bold 34px Verdana, sans-serif';
  ctx.fillText('One season. Nine beds. The last light is the harvest.', 640, 280);
  ctx.fillStyle = '#F6EEDC';
  ctx.font = '28px Verdana, sans-serif';
  ctx.fillText('A walled kitchen garden at the edge of a tidal marsh.', 640, 340);
  ctx.fillText('The frost comes Day 28. The tide floods Days 7, 14 and 21.', 640, 380);
  ctx.fillStyle = '#E8A93D';
  ctx.font = 'bold 32px Verdana, sans-serif';
  ctx.fillText('CLICK OR PRESS ENTER TO PLAY', 640, 470);
  ctx.fillStyle = '#F6EEDC';
  ctx.font = '24px Verdana, sans-serif';
  ctx.fillText('1–6 SEED · CLICK A BED TO PLANT, WATER, HARVEST · SPACE WATER · E HARVEST', 640, 530);
  ctx.fillText('ENTER END DAY · P PAUSE · M MUTE · 6 CROPS · 28 DAYS · FESTIVAL DAY 21', 640, 566);
  ctx.font = '22px Verdana, sans-serif';
  ctx.fillStyle = 'rgba(246,238,220,0.8)';
  ctx.fillText('Pumpkins pay triple at the Harvest Festival — if you sowed them in time.', 640, 630);
}

function drawSummaryPanel(title, lines, foot) {
  drawPlay();
  ctx.fillStyle = 'rgba(58,46,63,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#F6EEDC';
  ctx.beginPath();
  ctx.roundRect(340, 150, 600, 380, 16);
  ctx.fill();
  ctx.strokeStyle = '#E8A93D';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#3A2E3F';
  ctx.textAlign = 'center';
  ctx.font = 'bold 40px Verdana, sans-serif';
  ctx.fillText(title, 640, 210);
  ctx.font = '26px Verdana, sans-serif';
  ctx.textAlign = 'left';
  lines.forEach((line, i) => ctx.fillText(line, 390, 260 + i * 40));
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2F6F6A';
  ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.fillText(foot, 640, 500);
}

function drawSummary() {
  const s = state.summary;
  const lines = [
    `Weather: ${s.weather}${s.flood ? ' · TIDE FLOOD AT NOON' : ''}`,
    `Beds grown today: ${s.grown} · Watered: ${s.watered}/9`,
    `Harvested: ${s.harvested} crops · Earned: ${s.earned}c`,
    `Coins now: ${s.coins}c`,
  ];
  if (s.washedAway.length) lines.push(`Washed away by the tide: beds ${s.washedAway.map((i) => i + 1).join(', ')}`);
  const next = s.nextWeather ? `Tomorrow: ${s.nextWeather.label}${s.nextFlood ? ' · TIDE — RAISE THE LOW BEDS' : ''}` : 'The frost comes tomorrow.';
  drawSummaryPanel(`DAY ${s.day} DONE — SUNSET`, lines, `CLICK OR PRESS ENTER · ${next}`);
}

function drawFestival() {
  const s = state.summary;
  drawSummaryPanel(
    'HARVEST FESTIVAL — DAY 21',
    [
      `Festival pumpkins paid: ${state.festivalPaid}c at ×3`,
      `Earned today: ${s ? s.earned : 0}c · Coins now: ${state.coins}c`,
      'Two pumpkins still READY in the beds.',
      'Seven days left before the first frost.',
    ],
    'CLICK OR PRESS ENTER TO KEEP GROWING'
  );
}

function drawFrost() {
  const total = Object.values(state.earned).reduce((a, b) => a + b, 0);
  const count = Object.values(state.harvest).reduce((a, b) => a + b, 0);
  drawSummaryPanel(
    'FIRST FROST — DAY 28',
    [
      `Season complete: ${count} crops harvested.`,
      `Coins earned all season: ${total}c`,
      `Festival bonus paid: ${state.festivalPaid}c`,
      `Final coins: ${state.coins}c`,
    ],
    'PRESS ENTER TO PLANT A NEW SEASON'
  );
}

function endDay() {
  finishDayAndShowSummary(state);
  if (state.screen === 'festival') sounds.festival();
}

function nextMorning() {
  if (startMorning(state)) {
    sounds.morning();
  } else {
    state = newGardenState();
    window.__marrowfield = state;
  }
}

function render() {
  ctx.save();
  if (state.shake > 0) {
    const s = state.shake * state.shake * 10;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  if (state.screen === 'title') drawTitle();
  else if (state.screen === 'summary') drawSummary();
  else if (state.screen === 'festival') drawFestival();
  else if (state.screen === 'frost') drawFrost();
  else drawPlay();
  ctx.restore();
}

function loop() {
  if (!state.paused && !shotMode) stepEffects(state);
  render();
  requestAnimationFrame(loop);
}

function canvasPoint(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * 1280,
    y: ((e.clientY - r.top) / r.height) * 720,
  };
}

canvas.addEventListener('click', (e) => {
  sounds.unlock();
  const p = canvasPoint(e);
  if (state.screen === 'title') {
    state.screen = 'play';
    sounds.morning();
    return;
  }
  if (state.screen === 'summary' || state.screen === 'festival') {
    nextMorning();
    return;
  }
  if (state.screen === 'frost') {
    state = newGardenState();
    window.__marrowfield = state;
    return;
  }
  if (state.paused) return;
  // Seed slots.
  if (p.y >= 594 && p.y <= 656) {
    const i = Math.floor((p.x - 16) / 102);
    if (i >= 0 && i < 6) {
      state.selectedSeed = CROP_ORDER[i];
      return;
    }
  }
  // END DAY button (left rail, under the tide box).
  if (p.x >= 8 && p.x <= 200 && p.y >= 500 && p.y <= 544) {
    endDay();
    return;
  }
  // Well / can refill.
  if (wellAtPoint(p.x, p.y)) {
    if (state.can === 0) {
      state.can = 6;
      sounds.refill();
    }
    return;
  }
  const bed = bedAtPoint(p.x, p.y);
  if (bed >= 0) actOnBed(state, bed, sounds);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && state.screen === 'title') {
    sounds.unlock();
    state.screen = 'play';
    sounds.morning();
    return;
  }
  if (e.key === 'Enter' && (state.screen === 'summary' || state.screen === 'festival')) {
    nextMorning();
    return;
  }
  if (e.key === 'Enter' && state.screen === 'frost') {
    state = newGardenState();
    window.__marrowfield = state;
    return;
  }
  if (state.screen !== 'play') return;
  handleKey(state, e.key, sounds, { endDay });
});

loop();
