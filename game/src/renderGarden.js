// renderGarden.js — everything drawn inside the bed field: the nine beds,
// each crop's silhouette at its stage, Wren with her watering can, splash
// and harvest particles, and the floating coin popups. Crop stages are
// readable without colour: every stage has its own shape plus a text tag.

import { CROPS } from './cropCatalog.js';
import { stageOf } from './gardenState.js';

export const FIELD = { x: 208, y: 188, w: 864, h: 368 };
export const BED_W = 280;
export const BED_H = 116;

export function bedRect(bed) {
  return {
    x: FIELD.x + bed.col * (BED_W + 12),
    y: FIELD.y + bed.row * (BED_H + 10),
    w: BED_W,
    h: BED_H,
  };
}

export function bedCenter(bed) {
  const r = bedRect(bed);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

const STAGE_TAGS = ['SEED', 'SPROUT', 'GROWING', 'READY'];

// One crop silhouette per crop per stage. Shapes differ on purpose:
// radish is round, lettuce is a layered rosette, bean climbs a pole,
// tomato is a bush, pumpkin is broad leaves with a bud, melon trails.
function drawCropShape(ctx, cropKey, stage, cx, cy, scale) {
  const crop = CROPS[cropKey];
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = crop.leaf;
  ctx.strokeStyle = '#3A2E3F';
  ctx.lineWidth = 2;
  if (stage === 0) {
    // Seed: three dots in the soil.
    ctx.fillStyle = '#5A3A28';
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.arc(dx, 4, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    // Sprout: two small leaves in a V.
    leaf(ctx, -8, 0, -0.6);
    leaf(ctx, 8, 0, 0.6);
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(0, -2, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 2) {
    if (cropKey === 'bean') {
      // Bean: a pole with climbing leaves.
      ctx.strokeStyle = '#7A5A3A';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.lineTo(0, -34);
      ctx.stroke();
      leaf(ctx, -12, -8, -0.9);
      leaf(ctx, 12, -18, 0.9);
      leaf(ctx, -10, -26, -0.5);
    } else if (cropKey === 'pumpkin') {
      // Pumpkin bloom: broad leaves and one gold flower.
      for (const a of [0, 1.2, 2.4, 3.6, 4.8]) {
        ctx.save();
        ctx.rotate(a);
        leaf(ctx, 16, 0, 0);
        ctx.restore();
      }
      ctx.fillStyle = '#E8A93D';
      ctx.beginPath();
      ctx.arc(0, -4, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF3C4';
      ctx.beginPath();
      ctx.arc(0, -4, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (cropKey === 'melon') {
      // Melon: trailing vine with stripes.
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-26, 14);
      ctx.quadraticCurveTo(0, -18, 26, 12);
      ctx.stroke();
      leaf(ctx, -14, -2, -0.7);
      leaf(ctx, 14, -4, 0.7);
    } else if (cropKey === 'lettuce') {
      // Lettuce: layered rosette rings.
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(0, 2, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.leaf;
      ctx.beginPath();
      ctx.arc(0, -2, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#CDE8A0';
      ctx.beginPath();
      ctx.arc(0, -4, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (cropKey === 'tomato') {
      // Tomato: bush with small green fruit.
      for (const [dx, dy] of [[-14, 4], [0, -8], [14, 4], [-6, 12], [8, 12]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#7A9B5A';
      ctx.beginPath();
      ctx.arc(-8, 2, 5, 0, Math.PI * 2);
      ctx.arc(10, -2, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Radish: round leaf ball with a red crown.
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(0, -12, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Mature: the fruit itself, big and unmistakable, with a gold ring.
    ctx.fillStyle = '#E8A93D';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.color;
    if (cropKey === 'radish') {
      ctx.beginPath();
      ctx.arc(0, 4, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(0, -22);
      ctx.stroke();
    } else if (cropKey === 'lettuce') {
      ctx.beginPath();
      ctx.arc(0, 0, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5E8C4A';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.stroke();
    } else if (cropKey === 'bean') {
      ctx.strokeStyle = '#7A5A3A';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.lineTo(0, -30);
      ctx.stroke();
      for (const dy of [-18, -6, 6]) {
        ctx.beginPath();
        ctx.ellipse(-8, dy, 6, 11, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cropKey === 'tomato') {
      for (const [dx, dy] of [[-12, -6], [10, -8], [0, 8]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 11, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cropKey === 'pumpkin') {
      ctx.beginPath();
      ctx.ellipse(0, 2, 24, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#B45A10';
      ctx.lineWidth = 2;
      for (const dx of [-10, 0, 10]) {
        ctx.beginPath();
        ctx.ellipse(dx, 2, 5, 16, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 2, 24, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2F7D3A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-22, 2);
      ctx.lineTo(22, 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function leaf(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.ellipse(0, -8, 7, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One bed: soil, mound ridge if raised, crop, stage tag, moisture drops,
// soil dots, READY glow. Selected bed gets a gold frame.
export function drawBed(ctx, state, bed) {
  const r = bedRect(bed);
  const selected = state.selectedBed === bed.index;
  ctx.save();
  // Soil slab: dark when wet, terracotta when dry.
  ctx.fillStyle = bed.moisture > 0 ? '#7A4526' : '#B4653A';
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  ctx.strokeStyle = selected ? '#E8A93D' : '#8A4A28';
  ctx.lineWidth = selected ? 5 : 3;
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(58,46,63,0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 14, r.y + (r.h / 3) * i);
    ctx.lineTo(r.x + r.w - 14, r.y + (r.h / 3) * i);
    ctx.stroke();
  }
  if (bed.mound) {
    ctx.fillStyle = '#8A5A34';
    roundRect(ctx, r.x + 8, r.y + r.h - 22, r.w - 16, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#F6EEDC';
    ctx.font = 'bold 16px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('▲ MOUND', r.x + 14, r.y + r.h - 10);
  }
  if (bed.crop) {
    const stage = stageOf(bed, CROPS[bed.crop].days);
    const c = bedCenter(bed);
    if (bed.ready) {
      // READY glow: gold ring + pulsing halo.
      ctx.fillStyle = 'rgba(232,169,61,0.35)';
      ctx.beginPath();
      ctx.arc(c.x, c.y - 6, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#E8A93D';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(c.x, c.y - 6, 40, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawCropShape(ctx, bed.crop, stage, c.x, c.y - 6, 1.0);
    // Stage tag: text cue, readable without colour.
    ctx.font = 'bold 18px Verdana, sans-serif';
    ctx.textAlign = 'center';
    const tag = STAGE_TAGS[stage];
    const tagW = ctx.measureText(tag).width + 18;
    ctx.fillStyle = bed.ready ? '#E8A93D' : 'rgba(246,238,220,0.92)';
    roundRect(ctx, c.x - tagW / 2, r.y + r.h - 32, tagW, 24, 8);
    ctx.fill();
    ctx.fillStyle = '#3A2E3F';
    ctx.fillText(tag, c.x, r.y + r.h - 14);
    // Crop name + progress.
    ctx.font = 'bold 19px Verdana, sans-serif';
    ctx.fillStyle = '#F6EEDC';
    ctx.fillText(
      `${CROPS[bed.crop].name} ${bed.growth}/${CROPS[bed.crop].days}`,
      c.x, r.y + 24
    );
  } else {
    // Empty bed: label sits in the crop-name slot at the top, so the
    // middle stays clear for popups and the moisture row below never
    // collides with it (at h=116 the centred label touched "n/3").
    ctx.font = 'bold 20px Verdana, sans-serif';
    ctx.fillStyle = 'rgba(246,238,220,0.75)';
    ctx.textAlign = 'center';
    ctx.fillText('EMPTY BED', r.x + r.w / 2, r.y + 24);
  }
  // Moisture: three droplet slots, filled per level, plus "n/3".
  // Compact cluster at the bottom-left: dots r8 on a 22px pitch and
  // the count at 17px end at x+113, clear of every crop shape's left
  // edge at this height (worst case, a mature circle, reaches x+114).
  const mx = r.x + 14;
  const my = r.y + r.h - 52;
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < bed.moisture ? '#2F6F6A' : 'rgba(246,238,220,0.35)';
    ctx.beginPath();
    ctx.arc(mx + 12 + i * 22, my, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = 'bold 17px Verdana, sans-serif';
  ctx.fillStyle = '#F6EEDC';
  ctx.textAlign = 'left';
  ctx.fillText(`${bed.moisture}/3`, mx + 70, my + 6);
  // Soil richness dots: 3 rich, 2 good, 1 poor.
  const dots = bed.soil === 'rich' ? 3 : bed.soil === 'good' ? 2 : 1;
  for (let i = 0; i < dots; i++) {
    ctx.fillStyle = '#E8A93D';
    ctx.beginPath();
    ctx.arc(r.x + r.w - 22 - i * 20, r.y + 20, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Wren, pale-clad against the dark wet soil, with the oversized watering
// can in hand, tilted mid-pour, splash arcing onto the selected bed.
// The can is 84x56 — a third of a bed wide — held low against her body
// so it clears the bed's crop-name line above and the moisture row below.
export function drawWrenWithCan(ctx, state, pouring) {
  const bed = state.beds[state.selectedBed];
  const c = bedCenter(bed);
  const wx = c.x + 150;
  const wy = c.y + 44;
  ctx.save();
  // Body: pale apron dress.
  ctx.fillStyle = '#F6EEDC';
  roundRect(ctx, wx - 16, wy - 52, 32, 54, 10);
  ctx.fill();
  // Head + grey bun.
  ctx.fillStyle = '#E8C9A8';
  ctx.beginPath();
  ctx.arc(wx, wy - 64, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#C9C2B8';
  ctx.beginPath();
  ctx.arc(wx, wy - 76, 9, 0, Math.PI * 2);
  ctx.fill();
  // The can: oversized, teal, spout reaching left over the crop.
  const canX = wx - 72;
  const canY = wy - 44;
  ctx.fillStyle = '#2F6F6A';
  roundRect(ctx, canX - 42, canY - 28, 84, 56, 12);
  ctx.fill();
  ctx.strokeStyle = '#3A2E3F';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Highlight stripe so the can reads at judge size.
  ctx.fillStyle = '#7FC4BD';
  roundRect(ctx, canX - 34, canY - 20, 68, 10, 5);
  ctx.fill();
  // Spout: long, shallow, over the crop, flared rose at the tip.
  const tipX = canX - 96;
  const tipY = canY + 8;
  ctx.strokeStyle = '#2F6F6A';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(canX - 40, canY - 2);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
  ctx.fillStyle = '#2F6F6A';
  ctx.beginPath();
  ctx.arc(tipX, tipY, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3A2E3F';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Handle at the can's right edge, gripped by the arm.
  ctx.strokeStyle = '#3A2E3F';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(canX + 44, canY, 18, -1.2, 1.2);
  ctx.stroke();
  // Arm: shoulder to the handle, drawn over the can — hand-connected.
  ctx.strokeStyle = '#E8C9A8';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(wx - 10, wy - 34);
  ctx.lineTo(canX + 44, canY);
  ctx.stroke();
  if (pouring) {
    // Splash arc: droplets leave the rose and fall onto the bed,
    // ending clear of the stage tag below.
    for (let i = 0; i < 11; i++) {
      const t = i / 10;
      const sx = tipX - t * 24;
      const sy = tipY + t * t * 12 + t * 4;
      ctx.fillStyle = i % 2 ? '#7FC4BD' : '#2F6F6A';
      ctx.beginPath();
      ctx.arc(sx, sy, 7 - t * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Particles + floating coin popups (juice: small tier, returns to rest).
export function drawEffects(ctx, state) {
  for (const p of state.particles) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, 1 - p.age / 40);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.textAlign = 'center';
  for (const pop of state.popups) {
    ctx.globalAlpha = Math.max(0, 1 - pop.age / 60);
    ctx.fillStyle = '#E8A93D';
    ctx.fillText(pop.text, pop.x, pop.y - pop.age);
  }
  ctx.globalAlpha = 1;
}

export function burstParticles(state, x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 1 + Math.random() * 3;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 1,
      age: 0, color, size: 3 + Math.random() * 3,
    });
  }
}

export function stepEffects(state) {
  for (const p of state.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.12;
    p.age += 1;
  }
  state.particles = state.particles.filter((p) => p.age < 40);
  for (const pop of state.popups) pop.age += 1;
  state.popups = state.popups.filter((p) => p.age < 60);
  if (state.banner) state.bannerAge += 1;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - 0.02);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
