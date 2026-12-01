// Verdant Vale — garden rules: till, plant, water, grow, harvest, sell.
// One clear job: every action the player takes, and what a day ending
// does to the garden. No drawing and no input handling here.

import { CROPS, SEASONS, SEASON_ORDER, DAYS_PER_SEASON, STAGES, TUNING } from './config.js';
import { isMature, plotAt, seasonOf } from './state.js';

function note(state, text) {
  state.log.unshift(text);
  if (state.log.length > 5) state.log.length = 5;
}

export function setMessage(state, text, kind = 'info') {
  state.message = text;
  state.messageKind = kind;
}

// The season's pull on a crop: 2 stages a day when loved, 0 when hated,
// 1 otherwise. A hated season never kills a crop, it only stalls it.
export function seasonBoost(state, cropId) {
  const season = seasonOf(state);
  const crop = CROPS[cropId];
  if (crop.loves.includes(season)) return 2;
  if (crop.hates.includes(season)) return 0;
  return 1;
}

export function seasonHint(state, cropId) {
  const season = seasonOf(state);
  const crop = CROPS[cropId];
  if (crop.loves.includes(season)) return 'loves this season';
  if (crop.hates.includes(season)) return 'hates this season';
  return 'grows fine';
}

export function tillPlot(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return false;
  if (plot.tilled) {
    setMessage(state, 'That bed is already tilled. Plant a seed in it!', 'warn');
    return false;
  }
  plot.tilled = true;
  plot.moisture = 0;
  setMessage(state, `Bed tilled — ready for seeds.`, 'good');
  note(state, `Tilled bed ${col + 1}×${row + 1}.`);
  return true;
}

export function plantSeed(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return false;
  if (!plot.tilled) {
    setMessage(state, 'Till the bed with the hoe first.', 'warn');
    return false;
  }
  if (plot.crop) {
    setMessage(state, `A ${CROPS[plot.crop].name} already grows here.`, 'warn');
    return false;
  }
  const cropId = state.selectedSeed;
  if ((state.seeds[cropId] || 0) <= 0) {
    setMessage(state, `No ${CROPS[cropId].name} seeds left — buy more below.`, 'warn');
    return false;
  }
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.stage = 0;
  plot.progress = 0;
  plot.wilted = false;
  setMessage(state, `${CROPS[cropId].name} planted! Water it every day.`, 'good');
  note(state, `Planted ${CROPS[cropId].name}.`);
  return true;
}

export function waterPlot(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return false;
  if (!plot.tilled) {
    setMessage(state, 'Nothing to water — till the bed first.', 'warn');
    return false;
  }
  if (plot.moisture >= TUNING.waterPerCan) {
    setMessage(state, 'That bed is soaked already.', 'warn');
    return false;
  }
  plot.moisture = TUNING.waterPerCan;
  plot.wateredToday = true;
  plot.wilted = false;
  if (plot.crop) {
    setMessage(state, `Watered the ${CROPS[plot.crop].name}. It will grow tonight.`, 'good');
  } else {
    setMessage(state, 'Bed watered — seeds love damp soil.', 'good');
  }
  return true;
}

export function harvestPlot(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return false;
  if (!plot.crop || !isMature(plot)) {
    setMessage(state, 'Nothing ripe here yet — wait for the last growth stage.', 'warn');
    return false;
  }
  const cropId = plot.crop;
  state.basket[cropId] = (state.basket[cropId] || 0) + 1;
  state.harvestedTotal += 1;
  plot.crop = null;
  plot.stage = 0;
  plot.progress = 0;
  plot.moisture = 1;
  setMessage(state, `${CROPS[cropId].name} harvested! Sell it from your basket.`, 'good');
  note(state, `Harvested a ${CROPS[cropId].name}.`);
  return true;
}

export function buySeeds(state, cropId, count = 1) {
  const crop = CROPS[cropId];
  const cost = crop.seedCost * count;
  if (state.coins < cost) {
    setMessage(state, `Not enough coins — ${crop.name} seeds cost ${cost}.`, 'warn');
    return false;
  }
  state.coins -= cost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + count;
  setMessage(state, `Bought ${count} × ${crop.name} seed${count > 1 ? 's' : ''} for ${cost} coins.`, 'good');
  note(state, `Bought ${count} ${crop.name} seed${count > 1 ? 's' : ''}.`);
  return true;
}

export function sellBasket(state) {
  let total = 0;
  let count = 0;
  for (const [cropId, n] of Object.entries(state.basket)) {
    total += CROPS[cropId].sellPrice * n;
    count += n;
  }
  if (count === 0) {
    setMessage(state, 'Your basket is empty — harvest something ripe first.', 'warn');
    return false;
  }
  state.coins += total;
  state.earnedTotal += total;
  state.seasonEarned += total;
  state.soldTotal += count;
  state.basket = {};
  setMessage(state, `Sold ${count} harvest${count > 1 ? 's' : ''} for ${total} coins!`, 'good');
  note(state, `Sold the harvest for ${total} coins.`);
  return true;
}

// One tool use on a plot, dispatching on the selected tool.
export function useToolOn(state, col, row) {
  if (state.tool === 'hoe') return tillPlot(state, col, row);
  if (state.tool === 'seeds') return plantSeed(state, col, row);
  if (state.tool === 'can') return waterPlot(state, col, row);
  if (state.tool === 'basket') return harvestPlot(state, col, row);
  return false;
}

function growOneDay(state, plot) {
  if (!plot.crop) return;
  const boost = seasonBoost(state, plot.crop);
  if (plot.moisture <= 0) {
    plot.wilted = true;
    note(state, `A ${CROPS[plot.crop].name} went thirsty — no growth today.`);
    return;
  }
  plot.wilted = false;
  if (boost === 0) {
    note(state, `A ${CROPS[plot.crop].name} hates ${SEASONS[seasonOf(state)].name} — it waits.`);
    return;
  }
  // Each watered day banks progress; a stage needs daysToGrow/4 of progress.
  plot.progress += boost;
  const perStage = CROPS[plot.crop].daysToGrow / 4;
  while (plot.progress >= perStage && plot.stage < 4) {
    plot.progress -= perStage;
    plot.stage += 1;
  }
  if (plot.stage >= 4) {
    plot.stage = 4;
    plot.progress = 0;
  }
}

// End the day: crops grow (or stall), soil dries, the season may turn.
export function endDay(state) {
  if (state.over) return false;
  for (const plot of state.plots) {
    growOneDay(state, plot);
    plot.moisture = Math.max(0, plot.moisture - 1);
    plot.wateredToday = false;
  }
  state.yearDay += 1;
  state.day += 1;
  if (state.day > DAYS_PER_SEASON) {
    state.day = 1;
    state.seasonIndex += 1;
    state.seasonEarned = 0;
    if (state.seasonIndex >= SEASON_ORDER.length) {
      state.seasonIndex = SEASON_ORDER.length - 1;
      state.over = true;
      setMessage(state, `A full year in Verdant Vale! You earned ${state.earnedTotal} coins and harvested ${state.harvestedTotal} crops.`, 'good');
      note(state, 'Year complete — what a garden!');
      return true;
    }
    const season = SEASONS[seasonOf(state)];
    setMessage(state, `${season.name} arrives! New season goal: earn ${TUNING.seasonGoalCoins} coins before it ends.`, 'good');
    note(state, `${season.name} begins.`);
  } else {
    const ripe = state.plots.filter(isMature).length;
    setMessage(
      state,
      ripe > 0
        ? `Day ${state.day} of ${SEASONS[seasonOf(state)].name}. ${ripe} crop${ripe > 1 ? 's are' : ' is'} ripe — harvest with the basket!`
        : `Day ${state.day} of ${SEASONS[seasonOf(state)].name}. Water anything thirsty.`,
      'info',
    );
  }
  return true;
}

export function goalReached(state) {
  return state.seasonEarned >= TUNING.seasonGoalCoins;
}
