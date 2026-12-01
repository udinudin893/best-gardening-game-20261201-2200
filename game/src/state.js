// Verdant Vale — game state: one plain object, built fresh per game.
// One clear job: what a garden *is* at a moment. Rules live in garden.js,
// drawing lives in render.js; this file only shapes the data.

import { CROPS, SEASON_ORDER, TUNING } from './config.js';

// A plot is one bed in the garden grid.
export function newPlot(col, row) {
  return {
    col,
    row,
    tilled: false,
    crop: null, // crop id from CROPS, or null when empty
    stage: 0, // index into STAGES; 0 is a fresh seed
    progress: 0, // watered days banked toward the next stage
    moisture: 0, // 0 dry, 1 damp, 2 soaked
    wateredToday: false,
    wilted: false,
  };
}

export function newGame() {
  const plots = [];
  for (let row = 0; row < TUNING.plotsRows; row++) {
    for (let col = 0; col < TUNING.plotsCols; col++) {
      plots.push(newPlot(col, row));
    }
  }
  return {
    day: 1, // day inside the current season, 1-based
    seasonIndex: 0, // index into SEASON_ORDER
    yearDay: 1, // day inside the year, 1-based
    coins: TUNING.startCoins,
    seeds: { ...TUNING.startSeeds },
    basket: {}, // crop id -> harvested count waiting to be sold
    harvestedTotal: 0,
    earnedTotal: 0,
    soldTotal: 0,
    seasonEarned: 0, // coins earned from sales inside this season
    plots,
    tool: 'can',
    selectedSeed: 'sunpea',
    gardener: { col: 1, row: 1, moving: false, face: 1 },
    selectedPlot: null, // "col,row" of the plot under the cursor
    message: 'Welcome to Verdant Vale! Till a bed, plant a seed, water it.',
    messageKind: 'info',
    muted: false,
    over: false, // true once a full year is played
    log: [], // short event lines shown in the journal
  };
}

export function seasonOf(state) {
  return SEASON_ORDER[state.seasonIndex];
}

export function seasonDayCount(state) {
  return state.day;
}

export function plotAt(state, col, row) {
  return state.plots.find((p) => p.col === col && p.row === row) || null;
}

export function plotKey(plot) {
  return `${plot.col},${plot.row}`;
}

export function cropOf(plot) {
  return plot.crop ? CROPS[plot.crop] : null;
}

export function isMature(plot) {
  return plot.crop !== null && plot.stage >= 4;
}

export function basketCount(state) {
  return Object.values(state.basket).reduce((sum, n) => sum + n, 0);
}

export function seedCount(state, cropId) {
  return state.seeds[cropId] || 0;
}
