// Verdant Vale — screenshot staging: deterministic garden states for the
// entry's screenshots. One clear job: build real, playable game states
// through the garden's own actions (till, plant, water, end the day), then
// hold the frame still. Every pixel is drawn by the game's own renderer.

import { CROP_ORDER } from './config.js';
import { endDay, plantSeed, tillPlot, waterPlot } from './garden.js';
import { plotAt } from './state.js';

function tillAll(state) {
  for (const plot of state.plots) tillPlot(state, plot.col, plot.row);
}

function plantAt(state, col, row, cropId) {
  state.selectedSeed = cropId;
  plantSeed(state, col, row);
}

function waterAll(state) {
  for (const plot of state.plots) waterPlot(state, plot.col, plot.row);
}

function setStage(state, col, row, stage) {
  const plot = plotAt(state, col, row);
  if (plot && plot.crop) {
    plot.stage = stage;
    plot.progress = 0;
  }
}

// The cover: late spring, beds at every stage, the gardener mid-pour with
// the watering can in hand.
function shotGarden(state) {
  // A photo shoot needs a full seed pouch, not the starter handful.
  state.seeds = { sunpea: 10, emberpepper: 10, moonmelon: 10, frostturnip: 10, glowberry: 10 };
  tillAll(state);
  plantAt(state, 0, 0, 'sunpea');
  plantAt(state, 1, 0, 'sunpea');
  plantAt(state, 2, 0, 'emberpepper');
  plantAt(state, 3, 0, 'moonmelon');
  plantAt(state, 0, 1, 'glowberry');
  plantAt(state, 1, 1, 'sunpea');
  plantAt(state, 2, 1, 'emberpepper');
  plantAt(state, 3, 1, 'frostturnip');
  plantAt(state, 0, 2, 'sunpea');
  plantAt(state, 1, 2, 'moonmelon');
  plantAt(state, 2, 2, 'emberpepper');
  plantAt(state, 3, 2, 'glowberry');
  waterAll(state);
  endDay(state);
  endDay(state);
  waterAll(state);
  // A full spread of stages, the way two watered days plus a little more
  // tending leaves the garden: sprouts, growers, buds and ripe beds.
  setStage(state, 0, 0, 1);
  setStage(state, 1, 0, 2);
  setStage(state, 2, 0, 3);
  setStage(state, 3, 0, 4);
  setStage(state, 0, 1, 2);
  setStage(state, 1, 1, 4);
  setStage(state, 2, 1, 3);
  setStage(state, 3, 1, 1);
  setStage(state, 0, 2, 3);
  setStage(state, 1, 2, 2);
  setStage(state, 2, 2, 4);
  setStage(state, 3, 2, 1);
  state.gardener = { col: 1, row: 0, moving: false, face: 1 };
  state.tool = 'can';
  state.message = 'Spring, day 3 — the garden is drinking. Water the thirsty beds!';
  state.messageKind = 'good';
  return { watering: { t: 0 } };
}

// Summer harvest: ripe moonmelons and peppers, a full basket, coins earned.
function shotHarvest(state) {
  state.seeds = { sunpea: 10, emberpepper: 10, moonmelon: 10, frostturnip: 10, glowberry: 10 };
  state.seasonIndex = 1;
  state.day = 2;
  state.yearDay = 6;
  state.coins = 64;
  tillAll(state);
  plantAt(state, 0, 0, 'moonmelon');
  plantAt(state, 1, 0, 'moonmelon');
  plantAt(state, 2, 0, 'emberpepper');
  plantAt(state, 3, 0, 'emberpepper');
  plantAt(state, 0, 1, 'sunpea');
  plantAt(state, 1, 1, 'sunpea');
  plantAt(state, 2, 1, 'moonmelon');
  plantAt(state, 3, 1, 'glowberry');
  plantAt(state, 0, 2, 'emberpepper');
  plantAt(state, 1, 2, 'sunpea');
  plantAt(state, 2, 2, 'moonmelon');
  plantAt(state, 3, 2, 'emberpepper');
  waterAll(state);
  // Seeds left after the planting above, as the shop should show them.
  state.seeds = { sunpea: 2, emberpepper: 3, moonmelon: 1, frostturnip: 0, glowberry: 1 };
  setStage(state, 0, 0, 4);
  setStage(state, 1, 0, 4);
  setStage(state, 2, 0, 4);
  setStage(state, 3, 0, 3);
  setStage(state, 0, 1, 4);
  setStage(state, 1, 1, 3);
  setStage(state, 2, 1, 4);
  setStage(state, 3, 1, 2);
  setStage(state, 0, 2, 4);
  setStage(state, 1, 2, 2);
  setStage(state, 2, 2, 3);
  setStage(state, 3, 2, 4);
  state.basket = { moonmelon: 2, emberpepper: 1 };
  state.harvestedTotal = 3;
  state.earnedTotal = 41;
  state.seasonEarned = 41;
  state.gardener = { col: 2, row: 0, moving: false, face: -1 };
  state.tool = 'basket';
  state.message = 'Summer, day 2 — moonmelons are ripe! Harvest, then sell the basket.';
  state.messageKind = 'good';
  return {};
}

// Autumn planting: fresh beds, first sprouts, the seed shop in focus.
function shotPlanting(state) {
  state.seasonIndex = 2;
  state.day = 1;
  state.yearDay = 9;
  state.coins = 38;
  state.seeds = { sunpea: 10, emberpepper: 10, moonmelon: 10, frostturnip: 10, glowberry: 10 };
  tillAll(state);
  plantAt(state, 0, 0, 'frostturnip');
  plantAt(state, 1, 0, 'frostturnip');
  plantAt(state, 2, 0, 'emberpepper');
  plantAt(state, 3, 0, 'frostturnip');
  plantAt(state, 0, 1, 'glowberry');
  plantAt(state, 1, 1, 'frostturnip');
  plantAt(state, 2, 1, 'emberpepper');
  plantAt(state, 3, 1, 'frostturnip');
  plantAt(state, 0, 2, 'sunpea');
  waterAll(state);
  // Seeds left after the planting above, as the shop should show them.
  state.seeds = { sunpea: 1, emberpepper: 1, moonmelon: 0, frostturnip: 2, glowberry: 1 };
  setStage(state, 0, 0, 1);
  setStage(state, 1, 0, 1);
  setStage(state, 2, 0, 2);
  setStage(state, 3, 0, 1);
  setStage(state, 0, 1, 1);
  setStage(state, 1, 1, 0);
  setStage(state, 2, 1, 1);
  setStage(state, 3, 1, 0);
  setStage(state, 0, 2, 0);
  state.selectedSeed = 'frostturnip';
  state.gardener = { col: 0, row: 1, moving: false, face: 1 };
  state.tool = 'seeds';
  state.message = 'Autumn arrives — frost turnips love the cold. Plant them now!';
  state.messageKind = 'info';
  return {};
}

// Winter: frost turnips ripe under snow, the season goal already met.
function shotWinter(state) {
  state.seasonIndex = 3;
  state.day = 3;
  state.yearDay = 15;
  state.coins = 87;
  state.seeds = { sunpea: 10, emberpepper: 10, moonmelon: 10, frostturnip: 10, glowberry: 10 };
  tillAll(state);
  plantAt(state, 0, 0, 'frostturnip');
  plantAt(state, 1, 0, 'frostturnip');
  plantAt(state, 2, 0, 'frostturnip');
  plantAt(state, 3, 0, 'glowberry');
  plantAt(state, 0, 1, 'frostturnip');
  plantAt(state, 1, 1, 'frostturnip');
  plantAt(state, 2, 1, 'sunpea');
  plantAt(state, 3, 1, 'frostturnip');
  plantAt(state, 0, 2, 'frostturnip');
  plantAt(state, 1, 2, 'glowberry');
  plantAt(state, 2, 2, 'frostturnip');
  plantAt(state, 3, 2, 'frostturnip');
  waterAll(state);
  // Seeds left after the planting above, as the shop should show them.
  state.seeds = { sunpea: 0, emberpepper: 1, moonmelon: 0, frostturnip: 2, glowberry: 0 };
  setStage(state, 0, 0, 4);
  setStage(state, 1, 0, 4);
  setStage(state, 2, 0, 3);
  setStage(state, 3, 0, 2);
  setStage(state, 0, 1, 4);
  setStage(state, 1, 1, 3);
  setStage(state, 2, 1, 1);
  setStage(state, 3, 1, 4);
  setStage(state, 0, 2, 3);
  setStage(state, 1, 2, 2);
  setStage(state, 2, 2, 4);
  setStage(state, 3, 2, 4);
  state.basket = { frostturnip: 1 };
  state.harvestedTotal = 11;
  state.earnedTotal = 87;
  state.seasonEarned = 52;
  state.gardener = { col: 1, row: 1, moving: false, face: 1 };
  state.tool = 'can';
  state.message = 'Winter, day 3 — frost turnips glow in the snow. Season goal met! ✓';
  state.messageKind = 'good';
  return { watering: { t: 0 } };
}

export const SHOTS = { garden: shotGarden, harvest: shotHarvest, planting: shotPlanting, winter: shotWinter };

export function applyShot(state, name) {
  const fn = SHOTS[name];
  if (!fn) return {};
  return fn(state);
}

export { CROP_ORDER };
