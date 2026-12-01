// Verdant Vale — boot and game loop: wire state, rules, drawing, input and
// the HUD together. One clear job: the frame. Everything else is a module.

import { CROP_ORDER } from './config.js';
import { newGame } from './state.js';
import { buySeeds, endDay, sellBasket, setMessage, useToolOn } from './garden.js';
import { drawGarden } from './render.js';
import { bindInput } from './input.js';
import { renderHUD } from './hud.js';
import { applyShot } from './shots.js';
import { sfx, startMusic } from './audio.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const state = newGame();

// Screenshot mode (?shot=garden|harvest|planting|winter): stage a real
// garden state, freeze the clock, and skip the music.
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotMode = Boolean(shotName);
let fx = {};
if (shotMode) {
  fx = applyShot(state, shotName) || {};
  // Screenshots are taken with sound on: the music never starts in shot
  // mode, but the toggle must read "Sound on" in the frame.
  state.muted = false;
}

let lastTool = state.tool;

function syncHUD() {
  renderHUD(state, {
    onSelectSeed: (cropId) => {
      state.selectedSeed = cropId;
      state.tool = 'seeds';
      setMessage(state, `Planting ${cropId} — click a tilled bed.`, 'info');
      syncHUD();
    },
    onBuySeed: (cropId) => {
      if (buySeeds(state, cropId, 1)) sfx.buy();
      else sfx.error();
      syncHUD();
    },
  });
}

function actOnPlot(col, row) {
  state.gardener = { col, row, moving: false, face: col >= state.gardener.col ? 1 : -1 };
  const before = state.harvestedTotal + state.coins;
  const ok = useToolOn(state, col, row);
  if (!ok) {
    sfx.error();
    syncHUD();
    return;
  }
  if (state.tool === 'can') {
    fx = { watering: { t: 0 } };
    sfx.water();
  } else if (state.tool === 'hoe') sfx.till();
  else if (state.tool === 'seeds') sfx.plant();
  else if (state.tool === 'basket') sfx.harvest();
  if (state.harvestedTotal + state.coins !== before) {
    // A harvest or a sale changed the totals; nothing extra to do here.
  }
  syncHUD();
}

bindInput(canvas, {
  onHover: (plot) => {
    state.selectedPlot = plot ? `${plot.col},${plot.row}` : null;
  },
  onPlotClick: (col, row) => actOnPlot(col, row),
  onTool: (tool) => {
    state.tool = tool;
    lastTool = tool;
    syncHUD();
  },
  onCycleSeed: () => {
    const i = CROP_ORDER.indexOf(state.selectedSeed);
    state.selectedSeed = CROP_ORDER[(i + 1) % CROP_ORDER.length];
    state.tool = 'seeds';
    syncHUD();
  },
  onEndDay: () => doEndDay(),
  onMute: () => {
    state.muted = !state.muted;
    syncHUD();
  },
  onMove: (dx, dy) => {
    const g = state.gardener;
    g.col = Math.max(0, Math.min(3, g.col + dx));
    g.row = Math.max(0, Math.min(2, g.row + dy));
    if (dx !== 0) g.face = dx;
    g.moving = true;
    setTimeout(() => { g.moving = false; }, 160);
  },
  onUse: () => actOnPlot(state.gardener.col, state.gardener.row),
});

document.getElementById('end-day-btn').addEventListener('click', () => doEndDay());
document.getElementById('sell-btn').addEventListener('click', () => {
  if (sellBasket(state)) sfx.coin();
  else sfx.error();
  syncHUD();
});
document.getElementById('mute-btn').addEventListener('click', () => {
  state.muted = !state.muted;
  syncHUD();
});
for (const tool of ['hoe', 'seeds', 'can', 'basket']) {
  document.getElementById(`tool-${tool}`).addEventListener('click', () => {
    state.tool = tool;
    lastTool = tool;
    syncHUD();
  });
}

function doEndDay() {
  const beforeSeason = state.seasonIndex;
  if (!endDay(state)) return;
  if (state.seasonIndex !== beforeSeason) sfx.season();
  else sfx.day();
  syncHUD();
}

if (!shotMode) startMusic(() => state.muted);

syncHUD();

// The frame: draw the garden, advance the watering animation, repaint the
// tool highlight when it changes. In shot mode the clock is frozen so the
// screenshot is the same every time it is taken.
function frame(now) {
  const t = shotMode ? 1200 : now;
  if (fx.watering) {
    fx.watering.t += 16;
    if (fx.watering.t > 900) fx = {};
  }
  if (state.tool !== lastTool) lastTool = state.tool;
  drawGarden(ctx, state, t, fx);
  if (!shotMode) requestAnimationFrame(frame);
}
if (shotMode) frame(1200);
else requestAnimationFrame(frame);

// Expose the state for play-testing from the console.
window.__verdantVale = { state, endDay, buySeeds, sellBasket };
