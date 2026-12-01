// Verdant Vale — tuning data: crops, seasons and the economy.
// One clear job: every number the garden logic reads lives here, so
// balancing the game means editing this file and no other.

export const CROPS = {
  sunpea: {
    name: 'Sunpea',
    seedCost: 2,
    sellPrice: 6,
    daysToGrow: 2,
    loves: ['spring', 'summer'],
    hates: ['winter'],
    sproutColor: '#7ec850',
    midColor: '#4da33a',
    ripeColor: '#ffd23e',
    blurb: 'Quick and cheerful — the fastest payback in the garden.',
  },
  emberpepper: {
    name: 'Ember Pepper',
    seedCost: 4,
    sellPrice: 10,
    daysToGrow: 3,
    loves: ['summer', 'autumn'],
    hates: ['spring'],
    sproutColor: '#8fce5a',
    midColor: '#3f8f3a',
    ripeColor: '#e8491d',
    blurb: 'Hot in summer sun. Plant it late, harvest it rich.',
  },
  moonmelon: {
    name: 'Moonmelon',
    seedCost: 5,
    sellPrice: 14,
    daysToGrow: 4,
    loves: ['summer'],
    hates: ['autumn'],
    sproutColor: '#9ed67a',
    midColor: '#58a83c',
    ripeColor: '#2fa36b',
    blurb: 'Slow, heavy, worth the wait. A summer-only star.',
  },
  frostturnip: {
    name: 'Frost Turnip',
    seedCost: 3,
    sellPrice: 9,
    daysToGrow: 3,
    loves: ['autumn', 'winter'],
    hates: ['summer'],
    sproutColor: '#a8d8b0',
    midColor: '#6fae7e',
    ripeColor: '#e8f4ff',
    blurb: 'Sweetens after frost. The cold-season workhorse.',
  },
  glowberry: {
    name: 'Glowberry',
    seedCost: 8,
    sellPrice: 22,
    daysToGrow: 5,
    loves: ['spring', 'autumn'],
    hates: [],
    sproutColor: '#b78ce8',
    midColor: '#8a5fd0',
    ripeColor: '#c77dff',
    blurb: 'Five days of patience for the brightest payout.',
  },
};

export const CROP_ORDER = ['sunpea', 'emberpepper', 'moonmelon', 'frostturnip', 'glowberry'];

// Growth stages every crop walks through. A crop is harvestable at the
// last stage. Watered growth advances one stage a day, two in a loved
// season; a hated season stalls growth for the day.
export const STAGES = ['seed', 'sprout', 'growing', 'budding', 'mature'];

export const SEASONS = {
  spring: { name: 'Spring', days: 4, leaf: '#8fd07a', sky: '#bfe8ff', soil: '#6b4a2f', order: 0 },
  summer: { name: 'Summer', days: 4, leaf: '#4da33a', sky: '#a5dcf7', soil: '#7a5230', order: 1 },
  autumn: { name: 'Autumn', days: 4, leaf: '#d08a3a', sky: '#f2d3a0', soil: '#5f4128', order: 2 },
  winter: { name: 'Winter', days: 4, leaf: '#b9c9d6', sky: '#dfe9f2', soil: '#54402c', order: 3 },
};

export const SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];

// One season lasts this many days; a year is four seasons.
export const DAYS_PER_SEASON = 4;

export const TUNING = {
  startCoins: 20,
  startSeeds: { sunpea: 3, emberpepper: 1, moonmelon: 0, frostturnip: 1, glowberry: 0 },
  plotsCols: 4,
  plotsRows: 3,
  // A plot dries out one moisture point at the end of each day.
  waterPerCan: 2,
  // Season goal: earn this many coins from sales before the season ends.
  seasonGoalCoins: 40,
};

export const TOOL_IDS = ['hoe', 'seeds', 'can', 'basket'];

export const TOOL_NAMES = {
  hoe: 'Hoe — till soil',
  seeds: 'Seeds — plant',
  can: 'Watering Can',
  basket: 'Basket — harvest',
};
