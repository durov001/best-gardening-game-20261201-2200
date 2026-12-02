// gardenHud.js — the four HUD zones, each with a hard budget so nothing
// shrinks below legibility at the judge's 768x432 cover size:
// (A) top band, (B) calendar band, (C) centre rails around the beds,
// (D) bottom band with the labelled SEEDS and HARVEST groups. One coin
// total, one festival decision card, one moment banner in its own band
// between the calendar and the beds (never over the bed field).
// The market board lives inside the right rail as two lines, not as
// its own zone.
// Every rail line is wrapped short on purpose: the rail is 192px wide,
// so no line may exceed about 15 characters at 20px type.

import { CROPS, CROP_ORDER, CAN_CAPACITY } from './cropCatalog.js';
import { calendarCells, daysToFrost, daysToFestival, weatherForDay, forecastStrip } from './seasonCalendar.js';
import { moistureLabel } from './waterSoil.js';
import { soilLabel as soilText } from './soilFertility.js';
import { forecastForBed } from './plantSeed.js';
import { totalEarned, wateredBedCount } from './gardenState.js';
import { roundRect } from './renderGarden.js';

const W = 1280;
const H = 720;
const PLUM = '#3A2E3F';
const CREAM = '#F6EEDC';
const GOLD = '#E8A93D';
const TEAL = '#2F6F6A';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(246,238,220,0.94)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(58,46,63,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function chip(ctx, x, y, text, fill, fg) {
  ctx.font = 'bold 22px Verdana, sans-serif';
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, 34, 17);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + 24);
  return w;
}

// Zone A — top band: name + day chips left, one coin total + weather right.
export function drawTopBand(ctx, state) {
  ctx.fillStyle = '#3A2E3F';
  ctx.fillRect(0, 0, W, 58);
  ctx.textAlign = 'left';
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 30px Verdana, sans-serif';
  ctx.fillText('MARROWFIELD', 16, 40);
  let cx = 268;
  cx += chip(ctx, cx, 12, `DAY ${state.day}/28`, GOLD, PLUM) + 10;
  const fest = daysToFestival(state.day);
  cx += chip(ctx, cx, 12, fest > 0 ? `FESTIVAL IN ${fest} DAYS` : 'FESTIVAL TODAY', '#E8821E', '#FFF') + 10;
  chip(ctx, cx, 12, `FROST IN ${daysToFrost(state.day)} DAYS`, '#7A9B5A', '#FFF');
  // One coin total, big.
  ctx.textAlign = 'right';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 34px Verdana, sans-serif';
  ctx.fillText(`${state.coins}c`, W - 16, 42);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 20px Verdana, sans-serif';
  const w = weatherForDay(state.day);
  ctx.fillText(`${w.icon} ${w.label}`, W - 150, 40);
}

// Zone B — calendar band: all 28 days in the left 960px, festival note +
// tomorrow's weather (shown a day ahead) in the right block.
export function drawCalendarBand(ctx, state) {
  ctx.fillStyle = '#5A4632';
  ctx.fillRect(0, 58, W, 56);
  const cells = calendarCells(state.day);
  const cw = 30;
  const gap = 4;
  const x0 = 12;
  ctx.textAlign = 'center';
  for (let i = 0; i < cells.length; i++) {
    const c = cells[i];
    const x = x0 + i * (cw + gap);
    const y = 64;
    ctx.fillStyle = c.festival ? GOLD : c.flood ? '#4E8FB0' : c.frost ? '#FFF' : CREAM;
    roundRect(ctx, x, y, cw, 42, 6);
    ctx.fill();
    if (c.today) {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.fillStyle = PLUM;
    ctx.font = 'bold 19px Verdana, sans-serif';
    ctx.fillText(String(c.day), x + cw / 2, y + 27);
    if (c.past) {
      ctx.strokeStyle = TEAL;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 6, y + 32);
      ctx.lineTo(x + 13, y + 39);
      ctx.lineTo(x + 26, y + 18);
      ctx.stroke();
    }
  }
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('DAY 21 ★ FESTIVAL', 990, 84);
  const next = forecastStrip(state.day)[1];
  if (next) {
    ctx.fillStyle = 'rgba(246,238,220,0.85)';
    ctx.font = '20px Verdana, sans-serif';
    ctx.fillText(`TOMORROW: ${next.weather.label}${next.flood ? ' · TIDE' : ''}`, 990, 108);
  }
}

// Zone C left rail — TODAY'S WORK checklist, every item derived from state.
export function drawGoalsRail(ctx, state) {
  panel(ctx, 8, 122, 192, 240);
  ctx.fillStyle = PLUM;
  ctx.font = 'bold 22px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText("TODAY'S WORK", 20, 150);
  const watered = wateredBedCount(state);
  const pumpkins = state.beds.filter((b) => b.crop === 'pumpkin').length + state.harvest.pumpkin;
  const goals = [
    { done: watered >= 9, text: `Water 9/9 (${watered}/9)` },
    { done: pumpkins >= 3, text: `Pumpkin ×3 (${pumpkins}/3)` },
    { done: state.moundsBought >= 2, text: `Mounds ×2 (${state.moundsBought}/2)` },
    { done: totalEarned(state) >= 400, text: `Sell 400c (${totalEarned(state)}c)` },
  ];
  const doneCount = goals.filter((g) => g.done).length;
  ctx.font = 'bold 22px Verdana, sans-serif';
  ctx.fillText(`${doneCount}/4 DONE`, 20, 180);
  ctx.font = '20px Verdana, sans-serif';
  goals.forEach((g, i) => {
    const y = 212 + i * 36;
    ctx.fillStyle = g.done ? TEAL : PLUM;
    ctx.fillText(g.done ? '☑' : '☐', 20, y);
    ctx.fillStyle = PLUM;
    ctx.fillText(g.text, 48, y);
  });
  // Tide warning box on flood days. Box 366..494 with 24px line pitch:
  // the last line ("hold.") baselines at 489, inside the box, clear of
  // the END DAY button at y 500.
  if ([7, 14, 21].includes(state.day)) {
    ctx.fillStyle = '#4E8FB0';
    roundRect(ctx, 8, 366, 192, 128, 10);
    ctx.fill();
    ctx.fillStyle = '#FFF';
    ctx.font = 'bold 20px Verdana, sans-serif';
    ctx.fillText('THE TIDE', 20, 392);
    ctx.font = '20px Verdana, sans-serif';
    ctx.fillText('Low beds lose', 20, 417);
    ctx.fillText('1 moisture at', 20, 441);
    ctx.fillText('noon. Mounds', 20, 465);
    ctx.fillText('hold.', 20, 489);
  }
}

// Zone C right rail — one festival decision card for the selected bed,
// the market in two lines, and the can status.
export function drawDecisionCard(ctx, state) {
  panel(ctx, 1080, 122, 192, 426);
  ctx.fillStyle = PLUM;
  ctx.textAlign = 'left';
  ctx.font = 'bold 22px Verdana, sans-serif';
  ctx.fillText('FESTIVAL CARD', 1092, 150);
  const fest = daysToFestival(state.day);
  ctx.font = '20px Verdana, sans-serif';
  ctx.fillText('PUMPKIN ×3', 1092, 180);
  ctx.fillText('FESTIVAL 330c', 1092, 204);
  ctx.fillText(fest > 0 ? `IN ${fest} DAYS` : 'TODAY', 1092, 228);
  ctx.strokeStyle = 'rgba(58,46,63,0.3)';
  ctx.beginPath();
  ctx.moveTo(1092, 242);
  ctx.lineTo(1260, 242);
  ctx.stroke();
  const bed = state.beds[state.selectedBed];
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.fillText(`BED ${bed.index + 1}`, 1092, 268);
  ctx.font = '19px Verdana, sans-serif';
  if (bed.crop) {
    const fc = forecastForBed(bed, state.day);
    const ml = moistureLabel(bed);
    const sl = soilText(bed);
    ctx.fillText(fc.line1, 1092, 294);
    ctx.fillText(fc.line2, 1092, 318);
    ctx.fillText(ml.line1, 1092, 344);
    ctx.fillText(ml.line2, 1092, 368);
    ctx.fillText(sl.line1, 1092, 394);
    ctx.fillText(sl.line2, 1092, 418);
  } else {
    const radishDay = state.day + 3;
    const pumpkinDay = state.day + 14;
    ctx.fillText('PLANT TODAY:', 1092, 294);
    ctx.fillText(`RADISH → D${radishDay}`, 1092, 318);
    ctx.fillText('12c · 3 DAYS', 1092, 342);
    ctx.fillText(`PUMPKIN → D${pumpkinDay}`, 1092, 368);
    ctx.fillText(pumpkinDay > 21 ? 'MISSES FESTIVAL' : 'FESTIVAL 330c', 1092, 392);
  }
  // Market, two lines only.
  ctx.strokeStyle = 'rgba(58,46,63,0.3)';
  ctx.beginPath();
  ctx.moveTo(1092, 432);
  ctx.lineTo(1260, 432);
  ctx.stroke();
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.fillText('MARKET TODAY', 1092, 458);
  ctx.font = '20px Verdana, sans-serif';
  ctx.fillText('PUMPKIN 110c', 1092, 482);
  ctx.fillText('FESTIVAL 330c', 1092, 506);
  // Can status.
  ctx.fillStyle = TEAL;
  roundRect(ctx, 1092, 516, 168, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#FFF';
  ctx.font = 'bold 19px Verdana, sans-serif';
  ctx.fillText(`CAN ${state.can}/${CAN_CAPACITY}`, 1102, 536);
}

// Zone D — bottom band: labelled SEEDS group, labelled HARVEST group,
// one key strip (with the compost count, so no number hides).
export function drawBottomBand(ctx, state) {
  ctx.fillStyle = '#3A2E3F';
  ctx.fillRect(0, 556, W, 164);
  // SEEDS group.
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 22px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEEDS — PRESS 1–6, CLICK A BED', 16, 584);
  CROP_ORDER.forEach((key, i) => {
    const x = 16 + i * 104;
    const y = 594;
    const sel = state.selectedSeed === key;
    ctx.fillStyle = sel ? GOLD : '#5A4632';
    roundRect(ctx, x, y, 100, 62, 8);
    ctx.fill();
    ctx.strokeStyle = sel ? '#FFF' : 'rgba(246,238,220,0.4)';
    ctx.lineWidth = sel ? 3 : 1;
    ctx.stroke();
    // Key badge, bottom-right corner so the name line never collides.
    ctx.fillStyle = sel ? PLUM : CREAM;
    ctx.beginPath();
    ctx.arc(x + 86, y + 46, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sel ? GOLD : PLUM;
    ctx.font = 'bold 16px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), x + 86, y + 51);
    // Name + count, name only on line one so it always fits.
    ctx.textAlign = 'left';
    ctx.fillStyle = sel ? PLUM : CREAM;
    ctx.font = 'bold 19px Verdana, sans-serif';
    ctx.fillText(CROPS[key].name, x + 10, y + 23);
    ctx.font = '19px Verdana, sans-serif';
    ctx.fillText(`×${state.seeds[key]} · ${CROPS[key].days}D`, x + 10, y + 48);
  });
  // HARVEST group.
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 22px Verdana, sans-serif';
  ctx.fillText('HARVEST — CLICK A READY CROP', 656, 584);
  CROP_ORDER.forEach((key, i) => {
    const x = 656 + i * 104;
    const y = 594;
    ctx.fillStyle = '#5A4632';
    roundRect(ctx, x, y, 100, 62, 8);
    ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 19px Verdana, sans-serif';
    ctx.fillText(CROPS[key].name, x + 10, y + 23);
    ctx.font = '19px Verdana, sans-serif';
    ctx.fillText(`×${state.harvest[key]} · ${state.earned[key]}c`, x + 10, y + 48);
  });
  // Key strip.
  ctx.fillStyle = 'rgba(246,238,220,0.8)';
  ctx.font = '20px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`1–6 SEED · SPACE WATER · E HARVEST · ENTER END DAY · P PAUSE · M MUTE · COMPOST ×${state.compost}`, W / 2, 694);
}

// The moment banner: one headline + one subline in its own dedicated
// band between the calendar and the beds (x 204..1076, y 114..184).
// It never overlaps a bed, a rail, or any crop — the same band is used
// for every shot state, so the cover, midseason and festival banners
// all sit clear of the bed field.
export function drawMomentBanner(ctx, state) {
  if (!state.banner) return;
  const x = 204;
  const y = 114;
  const w = 872;
  const h = 70;
  ctx.save();
  ctx.fillStyle = 'rgba(58,46,63,0.96)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 34px Verdana, sans-serif';
  ctx.fillText(state.banner.title, 640, y + 32);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.fillText(state.banner.sub, 640, y + 58);
  ctx.restore();
}
