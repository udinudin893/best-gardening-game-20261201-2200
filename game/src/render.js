// Verdant Vale — canvas drawing: grass, beds, plants, gardener, weather.
// One clear job: everything the player sees in the garden. It reads the
// state and the clock, and never changes either.

import { CROPS, SEASONS, STAGES } from './config.js';
import { isMature, plotAt, seasonOf } from './state.js';
import { seasonBoost } from './garden.js';

// Logical canvas size. The page scales the canvas to fit its slot.
export const VIEW_W = 940;
export const VIEW_H = 400;

const BED_W = 196;
const BED_H = 96;
const GAP_X = 26;
const GAP_Y = 22;
const ORIGIN_X = 30;
const ORIGIN_Y = 36;

export function bedRect(col, row) {
  return {
    x: ORIGIN_X + col * (BED_W + GAP_X),
    y: ORIGIN_Y + row * (BED_H + GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export function plotFromPoint(x, y) {
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const r = bedRect(col, row);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { col, row };
    }
  }
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawGrass(ctx, state, t) {
  const season = SEASONS[seasonOf(state)];
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, season.leaf);
  g.addColorStop(1, shade(season.leaf, -18));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Mown stripes.
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let i = 0; i < 5; i++) {
    if (i % 2 === 0) ctx.fillRect(0, i * 80, VIEW_W, 80);
  }
  // Drifting petals / leaves / snow, by season.
  ctx.fillStyle = seasonOf(state) === 'winter' ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 14; i++) {
    const x = ((i * 173 + t * 12) % (VIEW_W + 40)) - 20;
    const y = (i * 61) % VIEW_H;
    ctx.beginPath();
    ctx.arc(x, y, seasonOf(state) === 'winter' ? 3 : 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // A stone path along the bottom.
  ctx.fillStyle = 'rgba(120,96,64,0.55)';
  roundRect(ctx, 20, VIEW_H - 26, VIEW_W - 40, 18, 9);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  for (let x = 44; x < VIEW_W - 40; x += 52) {
    ctx.beginPath();
    ctx.ellipse(x, VIEW_H - 17, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Lighten (positive) or darken (negative) a #rrggbb colour.
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
  return `rgb(${r},${g},${b})`;
}

function drawBed(ctx, state, plot) {
  const r = bedRect(plot.col, plot.row);
  const season = SEASONS[seasonOf(state)];
  // Wooden frame.
  ctx.fillStyle = '#8a5a33';
  roundRect(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 10);
  ctx.fill();
  ctx.fillStyle = '#a9743f';
  roundRect(ctx, r.x - 5, r.y - 5, r.w + 10, 8, 5);
  ctx.fill();
  // Soil: darker when wet, pale and cracked when dry.
  const soil = plot.moisture > 0 ? shade(season.soil, -12) : shade(season.soil, 26);
  ctx.fillStyle = soil;
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  if (plot.moisture > 0) {
    ctx.fillStyle = 'rgba(40,90,200,0.18)';
    roundRect(ctx, r.x + 4, r.y + r.h - 18, r.w - 8, 12, 6);
    ctx.fill();
  } else if (plot.tilled) {
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(r.x + 30, r.y + 20);
    ctx.lineTo(r.x + 44, r.y + 34);
    ctx.lineTo(r.x + 38, r.y + 48);
    ctx.moveTo(r.x + 140, r.y + 55);
    ctx.lineTo(r.x + 152, r.y + 68);
    ctx.stroke();
  }
  if (!plot.tilled) {
    // Untilled: grass tufts over the soil.
    ctx.fillStyle = season.leaf;
    for (let i = 0; i < 6; i++) {
      const x = r.x + 22 + i * 30;
      ctx.beginPath();
      ctx.moveTo(x, r.y + r.h - 14);
      ctx.lineTo(x + 5, r.y + r.h - 30);
      ctx.lineTo(x + 10, r.y + r.h - 14);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('untilled — hoe me!', r.x + r.w / 2, r.y + r.h / 2 - 4);
    return;
  }
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + (r.h / 3) * i);
    ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 3) * i);
    ctx.stroke();
  }
  if (plot.crop) {
    // Three plants per bed, so the garden reads as full at a glance.
    const spots = [
      { dx: -56, s: 0.85 },
      { dx: 0, s: 1 },
      { dx: 56, s: 0.85 },
    ];
    for (const spot of spots) drawPlant(ctx, plot, r, r.x + r.w / 2 + spot.dx, spot.s);
    if (isMature(plot)) {
      ctx.fillStyle = '#fff8c0';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★ ripe ★', r.x + r.w / 2, r.y + 14);
    } else {
      drawDaysChip(ctx, state, plot, r);
    }
  } else if (plot.moisture > 0) {
    // A watered empty bed: seed dots in the furrows, no placeholder text.
    ctx.fillStyle = 'rgba(232,220,192,0.9)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(r.x + 24 + i * 30, r.y + r.h / 2 + (i % 2 === 0 ? -12 : 12), 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Moisture, made visible: droplets on a watered bed, so the carry-over
  // mechanic reads straight from the screenshot.
  if (plot.tilled && plot.moisture > 0) {
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('💧'.repeat(plot.moisture), r.x + r.w - 6, r.y + 20);
  }
}

// Days until this crop is ripe, from the progress it still needs and the
// season's pull on it — a small chip, so the different schedules read.
function drawDaysChip(ctx, state, plot, bed) {
  const crop = CROPS[plot.crop];
  const boost = seasonBoost(state, plot.crop);
  const text = boost <= 0 ? '💤 waits' : `⏳ ~${Math.max(1, Math.ceil(((4 - plot.stage) * (crop.daysToGrow / 4) - plot.progress) / boost))}d`;
  ctx.font = 'bold 11px sans-serif';
  const w = ctx.measureText(text).width + 10;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, bed.x + 6, bed.y + 6, w, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'left';
  ctx.fillText(text, bed.x + 11, bed.y + 18);
}

// Leaf shape per crop, so crops are recognisable by form, not colour alone.
function leafStyle(cropId) {
  if (cropId === 'emberpepper') return 'point';
  if (cropId === 'frostturnip') return 'jagged';
  if (cropId === 'moonmelon') return 'big';
  if (cropId === 'glowberry') return 'small';
  return 'round';
}

function drawPlant(ctx, plot, bed, cx, scale) {
  const crop = CROPS[plot.crop];
  const base = bed.y + bed.h - 10;
  const wilt = plot.wilted ? 0.55 : 1;
  const stage = STAGES[plot.stage];
  const style = leafStyle(plot.crop);
  const S = (v) => v * scale;
  ctx.save();
  ctx.globalAlpha = wilt;
  if (stage === 'seed') {
    ctx.fillStyle = '#e8dcc0';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(cx + i * 14, base - 5, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 'sprout') {
    drawStem(ctx, cx, base, S(20), crop.sproutColor);
    drawLeafPair(ctx, cx, base - S(17), S(11), crop.sproutColor, style);
  } else if (stage === 'growing') {
    drawStem(ctx, cx, base, S(34), crop.midColor);
    drawLeafPair(ctx, cx, base - S(18), S(15), crop.midColor, style);
    drawLeafPair(ctx, cx, base - S(29), S(11), crop.sproutColor, style);
  } else if (stage === 'budding') {
    drawStem(ctx, cx, base, S(46), crop.midColor);
    drawLeafPair(ctx, cx, base - S(20), S(17), crop.midColor, style);
    drawLeafPair(ctx, cx, base - S(35), S(13), crop.sproutColor, style);
    ctx.fillStyle = crop.ripeColor;
    ctx.beginPath();
    ctx.arc(cx, base - S(50), S(8), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.arc(cx - S(2), base - S(52), S(3), 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Mature: full plant, fruit in the crop's own shape, not just its colour.
    drawStem(ctx, cx, base, S(52), crop.midColor);
    drawLeafPair(ctx, cx, base - S(22), S(19), crop.midColor, style);
    drawLeafPair(ctx, cx, base - S(39), S(15), crop.sproutColor, style);
    drawRipeFruit(ctx, plot.crop, crop, cx, base, S);
  }
  ctx.restore();
  // Dry warning over a thirsty crop.
  if (plot.crop && plot.moisture === 0 && !isMature(plot) && scale === 1) {
    ctx.fillStyle = '#ff5a3c';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💧', bed.x + bed.w - 16, bed.y + 20);
  }
}

// Each crop's ripe fruit has its own silhouette: pods, cones, a big round
// melon, a half-buried bulb, a berry cluster.
function drawRipeFruit(ctx, cropId, crop, cx, base, S) {
  ctx.fillStyle = crop.ripeColor;
  if (cropId === 'sunpea') {
    // Dangling pods.
    for (const [dx, dy] of [[-15, -46], [10, -52], [0, -40]]) {
      ctx.beginPath();
      ctx.ellipse(cx + S(dx), base + S(dy), S(5), S(10), 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'emberpepper') {
    // Pointed cones, tip down.
    for (const [dx, dy] of [[-14, -50], [11, -54], [0, -42]]) {
      ctx.beginPath();
      ctx.moveTo(cx + S(dx - 6), base + S(dy - 8));
      ctx.lineTo(cx + S(dx + 6), base + S(dy - 8));
      ctx.lineTo(cx + S(dx), base + S(dy + 10));
      ctx.closePath();
      ctx.fill();
    }
  } else if (cropId === 'moonmelon') {
    // One big round melon, striped.
    ctx.beginPath();
    ctx.arc(cx, base - S(46), S(14), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, base - S(46), S(9), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(cx - S(4), base - S(50), S(3), 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'frostturnip') {
    // A white bulb, half-buried at the stem's foot.
    ctx.beginPath();
    ctx.arc(cx, base - S(12), S(11), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9ed67a';
    ctx.beginPath();
    ctx.arc(cx - S(4), base - S(20), S(4), 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Glowberry cluster: five small orbs.
    for (const [dx, dy, s] of [[-13, -48, 6], [9, -54, 7], [0, -42, 5], [-4, -56, 5], [14, -44, 5]]) {
      ctx.fillStyle = crop.ripeColor;
      ctx.beginPath();
      ctx.arc(cx + S(dx), base + S(dy), S(s), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath();
      ctx.arc(cx + S(dx - 1.5), base + S(dy - 1.5), S(1.5), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
}

function drawStem(ctx, x, base, h, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, base);
  ctx.quadraticCurveTo(x + 3, base - h / 2, x, base - h);
  ctx.stroke();
}

function drawLeafPair(ctx, x, y, size, color, style = 'round') {
  ctx.fillStyle = color;
  if (style === 'point') {
    // Ember Pepper: pointed leaves.
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + dir * size * 1.2, y - size * 0.7);
      ctx.lineTo(x + dir * size * 0.5, y + size * 0.5);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }
  if (style === 'jagged') {
    // Frost Turnip: pale, jagged little leaves.
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x + dir * size * 0.2, y);
      ctx.lineTo(x + dir * size * 1.1, y - size);
      ctx.lineTo(x + dir * size * 0.7, y - size * 0.3);
      ctx.lineTo(x + dir * size * 1.2, y - size * 0.5);
      ctx.lineTo(x + dir * size * 0.4, y + size * 0.4);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }
  const s = style === 'big' ? size * 1.25 : style === 'small' ? size * 0.7 : size;
  ctx.beginPath();
  ctx.ellipse(x - s * 0.7, y, s, s * 0.45, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + s * 0.7, y, s, s * 0.45, 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawGardener(ctx, state, t, fx) {
  const g = state.gardener;
  const r = bedRect(g.col, g.row);
  const bob = g.moving ? Math.sin(t / 90) * 2 : Math.sin(t / 500) * 1;
  const x = r.x + r.w / 2 + 62;
  const y = r.y + r.h - 8 + bob;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x, r.y + r.h - 4, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: green apron over a cream shirt.
  ctx.fillStyle = '#f7ead0';
  roundRect(ctx, x - 11, y - 42, 22, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#3f7d3a';
  roundRect(ctx, x - 9, y - 30, 18, 16, 5);
  ctx.fill();
  // Head + straw hat.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(x, y - 50, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(x, y - 56, 19, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a83c';
  roundRect(ctx, x - 9, y - 66, 18, 9, 4);
  ctx.fill();
  // Eyes.
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(x - 4 + g.face * 2, y - 51, 1.6, 0, Math.PI * 2);
  ctx.arc(x + 4 + g.face * 2, y - 51, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // The tool in hand: a watering can when watering, a hoe, seeds or a basket.
  if (state.tool === 'can') drawWateringCan(ctx, x + g.face * 12, y - 26, g.face, fx);
  else if (state.tool === 'hoe') {
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + g.face * 10, y - 30);
    ctx.lineTo(x + g.face * 22, y - 48);
    ctx.stroke();
    ctx.fillStyle = '#9aa0a6';
    ctx.fillRect(x + g.face * 22 - 4, y - 52, 12, 6);
  } else if (state.tool === 'seeds') {
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.arc(x + g.face * 14, y - 28, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7ec850';
    ctx.beginPath();
    ctx.arc(x + g.face * 14, y - 32, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#b07a3e';
    roundRect(ctx, x + g.face * 8, y - 30, 16, 10, 3);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.arc(x + g.face * 16, y - 32, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWateringCan(ctx, x, y, face, fx) {
  // A blue can, tilted forward, spout pointing down at the bed.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face, 1);
  ctx.fillStyle = '#3a7bd5';
  roundRect(ctx, -9, -8, 20, 15, 5);
  ctx.fill();
  ctx.fillStyle = '#2c63ad';
  ctx.beginPath();
  ctx.moveTo(10, -4);
  ctx.lineTo(20, 6);
  ctx.lineTo(16, 9);
  ctx.lineTo(8, 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2c63ad';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-11, -2, 6, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
  // Droplets while the can is pouring.
  if (fx && fx.watering) {
    const p = fx.watering;
    ctx.fillStyle = 'rgba(90,160,255,0.9)';
    for (let i = 0; i < 7; i++) {
      const dx = (i - 3) * 5 + Math.sin(p.t / 60 + i) * 2;
      const dy = ((p.t / 14 + i * 9) % 34) - 4;
      ctx.beginPath();
      ctx.arc(x + face * 20 + dx, y + 10 + dy, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawSelection(ctx, state) {
  if (!state.selectedPlot) return;
  const [col, row] = state.selectedPlot.split(',').map(Number);
  const r = bedRect(col, row);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 5]);
  roundRect(ctx, r.x - 8, r.y - 8, r.w + 16, r.h + 16, 12);
  ctx.stroke();
  ctx.setLineDash([]);
}

// Season tint over the whole garden: warm haze in summer, snow in winter.
function drawSeasonTint(ctx, state) {
  const season = seasonOf(state);
  if (season === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  } else if (season === 'summer') {
    ctx.fillStyle = 'rgba(255,220,120,0.08)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

export function drawGarden(ctx, state, t, fx) {
  drawGrass(ctx, state, t);
  for (const plot of state.plots) drawBed(ctx, state, plot);
  drawSelection(ctx, state);
  drawGardener(ctx, state, t, fx);
  drawSeasonTint(ctx, state);
  // Season label painted on the grass, top-left.
  const season = SEASONS[seasonOf(state)];
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, 12, 8, 250, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${season.name} · Day ${state.day} of ${SEASONS[seasonOf(state)].days} · Year day ${state.yearDay}`, 22, 25);
}

export { plotAt };
