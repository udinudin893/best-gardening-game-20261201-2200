// Verdant Vale — the DOM side panels: season calendar, seed shop,
// harvest basket, tools, journal and the message bar. One clear job:
// keep the HTML in sync with the state. The canvas never touches the DOM.

import { CROPS, CROP_ORDER, SEASONS, SEASON_ORDER, DAYS_PER_SEASON, STAGES, TUNING, TOOL_NAMES } from './config.js';
import { basketCount, seasonOf } from './state.js';
import { goalReached, seasonHint } from './garden.js';

function el(id) {
  return document.getElementById(id);
}

function stageLabel(plot) {
  if (!plot.crop) return 'empty';
  if (plot.stage >= 4) return 'ripe!';
  return STAGES[plot.stage];
}

export function renderHUD(state, callbacks) {
  const season = SEASONS[seasonOf(state)];
  el('coins').textContent = `${state.coins} 🪙`;
  el('season-now').textContent = `${season.name} · Day ${state.day}/${DAYS_PER_SEASON}`;
  el('year-day').textContent = `Year day ${state.yearDay} · ${state.harvestedTotal} harvested · ${state.earnedTotal} earned`;
  el('goal').textContent = goalReached(state)
    ? `✓ Season goal met — ${state.seasonEarned}/${TUNING.seasonGoalCoins} coins`
    : `Season goal: earn ${TUNING.seasonGoalCoins} coins (${state.seasonEarned}/${TUNING.seasonGoalCoins})`;
  el('goal').classList.toggle('done', goalReached(state));

  // Message bar.
  const msg = el('message');
  msg.textContent = state.message;
  msg.className = `message ${state.messageKind}`;

  // Tool buttons.
  for (const tool of ['hoe', 'seeds', 'can', 'basket']) {
    const btn = el(`tool-${tool}`);
    btn.classList.toggle('active', state.tool === tool);
    btn.title = TOOL_NAMES[tool];
  }
  el('seed-pick').textContent = `Planting: ${CROPS[state.selectedSeed].name}`;

  // Seed shop: every crop, its price, owned seeds, season hint.
  const shop = el('seed-shop');
  shop.innerHTML = '';
  for (const cropId of CROP_ORDER) {
    const crop = CROPS[cropId];
    const row = document.createElement('div');
    row.className = `shop-row${state.selectedSeed === cropId ? ' picked' : ''}`;
    row.innerHTML =
      `<button class="seed-name" data-seed="${cropId}">🌱 ${crop.name} <span class="hint">${seasonHint(state, cropId)}</span></button>` +
      `<span class="seed-owned">${state.seeds[cropId] || 0} owned</span>` +
      `<button class="buy" data-buy="${cropId}">Buy ${crop.seedCost}🪙</button>`;
    shop.appendChild(row);
  }
  shop.querySelectorAll('[data-seed]').forEach((b) =>
    b.addEventListener('click', () => callbacks.onSelectSeed(b.dataset.seed)));
  shop.querySelectorAll('[data-buy]').forEach((b) =>
    b.addEventListener('click', () => callbacks.onBuySeed(b.dataset.buy)));

  // Harvest basket.
  const basket = el('basket');
  const items = Object.entries(state.basket);
  if (items.length === 0) {
    basket.innerHTML = '<div class="empty">Basket is empty — harvest ripe crops.</div>';
  } else {
    basket.innerHTML = items
      .map(([cropId, n]) => `<div class="basket-row"><span>🧺 ${CROPS[cropId].name} × ${n}</span><span>${CROPS[cropId].sellPrice * n}🪙</span></div>`)
      .join('');
  }
  el('basket-count').textContent = `${basketCount(state)} in basket`;
  el('sell-btn').disabled = basketCount(state) === 0;

  // Season calendar: 16 cells, current day lit, season bands coloured.
  const cal = el('calendar');
  cal.innerHTML = '';
  SEASON_ORDER.forEach((seasonId, si) => {
    const band = document.createElement('div');
    band.className = 'cal-band';
    band.style.setProperty('--band', SEASONS[seasonId].leaf);
    const label = document.createElement('div');
    label.className = 'cal-label';
    label.textContent = SEASONS[seasonId].name.slice(0, 3);
    band.appendChild(label);
    for (let d = 1; d <= DAYS_PER_SEASON; d++) {
      const cell = document.createElement('div');
      const isCurrent = si === state.seasonIndex && d === state.day;
      const isPast = si < state.seasonIndex || (si === state.seasonIndex && d < state.day);
      cell.className = `cal-cell${isCurrent ? ' now' : ''}${isPast ? ' past' : ''}`;
      cell.textContent = d;
      band.appendChild(cell);
    }
    cal.appendChild(band);
  });

  // Journal: the last few events.
  const journal = el('journal');
  journal.innerHTML = state.log.length
    ? state.log.map((line) => `<div>• ${line}</div>`).join('')
    : '<div>Nothing yet — your garden story starts here.</div>';

  el('mute-btn').textContent = state.muted ? '🔇 Sound off' : '🔊 Sound on';
  el('end-day-btn').disabled = state.over;
}
