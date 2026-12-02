// Every tuning number, colour and crop of Marigold Row in one place. The playfield is a fixed
// 1280x720 logical area the renderer scales to the window, so no rule below depends on the screen.
// The garden itself lives in garden.js; nothing here draws and nothing here keeps state.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Four seasons of ten days, forty days to a year; the year's end closes the game. */
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 10;

/** Where the top strip, the beds and the right-hand panel sit on the 1280x720 field. */
export const LAYOUT = {
  topBar: { x: 0, y: 0, width: 1280, height: 92 },
  calendar: { x: 40, y: 100, width: 848, height: 76 },
  garden: { x: 40, y: 100, width: 848, height: 536 },
  panel: { x: 908, y: 100, width: 332, height: 536 },
  beds: { originX: 44, originY: 184, width: 196, height: 144, gapX: 18, gapY: 10, cols: 4, rows: 3 },
  footer: { x: 40, y: 650, width: 1200, height: 46 },
};

/** Twelve beds in a 4x3 block: the whole garden is one screen, nothing to scroll. */
export const BED_COUNT = LAYOUT.beds.cols * LAYOUT.beds.rows;

/**
 * The six crops, cheapest and quickest first. `days` is how many full growing days it needs,
 * `seasons` the seasons it grows and sells its best in, `regrow` how many days after a picking a
 * fruiting crop sets its next fruit (0: a root or head crop, one picking and the bed is free again).
 */
export const CROPS = [
  {
    id: 'radish',
    name: 'Radish',
    plural: 'Radishes',
    days: 2,
    seedCost: 4,
    price: 10,
    seasons: ['Spring', 'Autumn', 'Winter'],
    regrow: 0,
    blurb: 'Two days from seed to plate.',
  },
  {
    id: 'lettuce',
    name: 'Lettuce',
    plural: 'Lettuces',
    days: 3,
    seedCost: 7,
    price: 19,
    seasons: ['Spring', 'Autumn'],
    regrow: 0,
    blurb: 'A soft head, three days of watering.',
  },
  {
    id: 'carrot',
    name: 'Carrot',
    plural: 'Carrots',
    days: 4,
    seedCost: 10,
    price: 31,
    seasons: ['Spring', 'Summer'],
    regrow: 0,
    blurb: 'Deep roots; thirsty work.',
  },
  {
    id: 'tomato',
    name: 'Tomato',
    plural: 'Tomatoes',
    days: 5,
    seedCost: 15,
    price: 17,
    seasons: ['Summer', 'Autumn'],
    regrow: 2,
    blurb: 'Picks again every two days.',
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    plural: 'Sunflowers',
    days: 6,
    seedCost: 18,
    price: 54,
    seasons: ['Summer', 'Autumn'],
    regrow: 0,
    blurb: 'Slow and tall; the cart pays well.',
  },
  {
    id: 'pumpkin',
    name: 'Pumpkin',
    plural: 'Pumpkins',
    days: 7,
    seedCost: 22,
    price: 82,
    seasons: ['Autumn'],
    regrow: 0,
    blurb: 'Seven days, and only Autumn pays.',
  },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((crop) => [crop.id, crop]));

/** What a bed holds at the start of the year: a mixed garden, not an empty field. */
export const START_SEEDS = { radish: 5, lettuce: 4, carrot: 3, tomato: 2, sunflower: 1, pumpkin: 1 };

export const START_COINS = 14;

/** A day's work: fourteen actions, and every action below a bed costs energy. */
export const ENERGY_MAX = 14;
export const COST = { water: 1, plant: 1, harvest: 1, compost: 2, refill: 1 };

/** The watering can holds eight pours; a refill at the barrel costs one action. */
export const CAN_MAX = 8;

/** Soil and water carry between days: a pour fills, the night dries, a crop drinks what it needs. */
export const SOIL = {
  moistureMax: 100,
  pour: 62,
  nightDry: 26,
  drinkForFull: 45,
  drinkForHalf: 22,
  fertilityMax: 100,
  startFertility: 72,
  plantCost: 6,
  harvestCost: 12,
  compostGain: 34,
  compostCost: 2,
  fallowGain: 7,
  poorBelow: 30,
};

/** A crop picked in its own season sells for this much; out of season it still sells, plainly. */
export const IN_SEASON_BONUS = 1.35;
/** A generous bed (fertility 75 and up) yields one extra item on a picking. */
export const RICH_YIELD_AT = 75;

/** Weather is drawn once, seeded, so a year's calendar is fixed and can be read ahead. */
export const WEATHER = [
  { id: 'sun', name: 'Sun', dry: 1.15, tint: 'rgba(255, 216, 140, 0.20)' },
  { id: 'cloud', name: 'Cloud', dry: 0.75, tint: 'rgba(160, 178, 196, 0.18)' },
  { id: 'rain', name: 'Rain', dry: 0, tint: 'rgba(96, 132, 160, 0.26)', soaks: 46 },
];

export const PALETTE = {
  backdrop: '#241c18',
  paper: '#f6ecd9',
  paperDeep: '#e9dcc2',
  ink: '#3b2c22',
  inkSoft: '#6f5b4a',
  faded: '#a18b74',
  grass: '#8fae63',
  grassDark: '#75935a',
  grassLight: '#a9c47c',
  soil: '#7b5439',
  soilDark: '#5c3d2a',
  soilWet: '#4a2f20',
  soilDry: '#a8825e',
  wood: '#b9895b',
  woodDark: '#8d6540',
  woodLight: '#d5ab7c',
  marigold: '#e8a33d',
  marigoldDeep: '#c97c22',
  moss: '#5f7f4a',
  water: '#5aa7c4',
  waterLight: '#9fd4e3',
  card: '#fbf4e6',
  cardEdge: '#cbb894',
  panel: '#f2e6cf',
  warning: '#b8563f',
  ready: '#e8a33d',
};

export const FONT = '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif';

/** Where the year's best score is kept between visits (this browser only). */
export const BEST_KEY = 'marigold-row.best';
