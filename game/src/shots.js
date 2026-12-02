// The screenshot scenes behind ?shot=title|spring|summer|autumn|summary|winter|end. Each one plays
// the real rules forward from a fresh year with the gardener (gardener.js), then dresses the beds
// into a year's best frame: a spread of growth stages from just-sown to ripe, a can in hand, a
// crate part full, the season's own crops. Nothing here is drawn — staging sets the world up and
// render.js paints it — so a staged frame is a state the rules could really reach.
import { CROP_BY_ID, ENERGY_MAX } from './config.js';
import { playDay, playTo, workDay } from './gardener.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_SUMMARY, SCREEN_TITLE } from './render.js';

/** Which crop leads each season's frame: the one that is in season, quickest first among the good ones. */
const SEASON_LEAD = ['lettuce', 'tomato', 'pumpkin', 'radish'];

/**
 * Dress the beds for a frame: bed 0 ripe, then a bud, a young plant, a sprout and a fresh sowing,
 * the rest filled with the season's crop at mixed growth. Growth is set in whole-ish days so each
 * stage really is reached, and moisture is set so wet and dry beds both show.
 */
function dressBeds(world, leadId, day) {
  const state = world.state;
  const lead = CROP_BY_ID[leadId];
  const partner = leadId === 'pumpkin' ? 'sunflower' : leadId === 'sunflower' ? 'pumpkin' : 'carrot';
  // Growth fractions by stage: 1.0 ripe, 0.72 bud, 0.45 young, 0.14 sprout, 0 just sown.
  const plan = [
    { id: lead.id, growth: lead.days },
    { id: lead.id, growth: lead.days * 0.72 },
    { id: partner, growth: CROP_BY_ID[partner].days * 0.45 },
    { id: lead.id, growth: lead.days * 0.16 },
    { id: partner, growth: 0.35 },
    { id: lead.id, growth: lead.days },
    { id: partner, growth: CROP_BY_ID[partner].days * 0.78 },
    { id: lead.id, growth: lead.days * 0.5 },
    { id: partner, growth: CROP_BY_ID[partner].days * 0.3 },
    { id: lead.id, growth: lead.days * 0.86 },
    { id: partner, growth: CROP_BY_ID[partner].days },
    { id: lead.id, growth: lead.days * 0.2 },
  ];
  const moisture = [86, 62, 34, 74, 18, 92, 48, 68, 26, 80, 54, 40];
  const fertility = [88, 76, 58, 92, 68, 84, 72, 46, 80, 90, 62, 74];
  for (let index = 0; index < state.beds.length; index += 1) {
    const bed = state.beds[index];
    const entry = plan[index];
    bed.crop = { id: entry.id, growth: Math.round(entry.growth * 100) / 100 };
    bed.moisture = moisture[index];
    bed.fertility = fertility[index];
    bed.justHarvested = 0;
  }
  // A crate part full of the season's picking, and a can half poured.
  state.crate = {};
  state.crate[lead.id] = 3 + (day % 3);
  state.crate[partner] = 2;
  state.coins = 60 + day * 11;
  state.can = 5;
  state.energy = ENERGY_MAX - 3;
  state.selected = lead.id;
  state.seeds[lead.id] = 3;
  state.seeds[partner] = Math.max(2, state.seeds[partner] ?? 0);
  state.seeds.tomato = Math.max(2, state.seeds.tomato ?? 0);
  // The chosen bed is a dry one with a crop in it, so the can really is needed there.
  state.selectedBed = 4;
}

/** Leave the interface mid-watering: the can over the chosen bed, drops in the air, a bed hovered. */
function poseWatering(world) {
  const state = world.state;
  state.selectedBed = 4;
  state.pourClock = 0.2;
}

/** Stage `name` into `world`; returns the screen to paint and the interface's hover state. */
export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name === 'title') {
    state.best = 0;
    return { screen: SCREEN_TITLE, ui: { hoverBed: -1, hoverAction: null } };
  }

  if (name === 'end') {
    for (let day = 0; day < 41 && state.phase === 'play'; day += 1) playDay(world);
    if (state.phase === 'play') world.endDay();
    const final = world.score();
    state.best = Math.max(state.best, final);
    if (state.summary === null) state.summary = { revenue: 0, lines: [], ripened: 0, final };
    state.summary.final = final;
    return { screen: SCREEN_OVER, ui: { hoverBed: -1, hoverAction: null } };
  }

  if (name === 'summary') {
    // A real day of picking, closed once: the panel lists what the cart actually bought.
    playTo(world, 24);
    dressBeds(world, SEASON_LEAD[2], state.day);
    workDay(world);
    state.best = Math.max(state.best, world.score());
    if (state.phase !== 'summary') {
      // The day closed without the year ending: hand the panel the numbers it would have written.
      state.summary = { revenue: 0, lines: [], ripened: 0, final: world.score() };
      state.phase = 'summary';
    }
    return { screen: SCREEN_SUMMARY, ui: { hoverBed: -1, hoverAction: null } };
  }

  const frames = { spring: [5, 0], summer: [16, 1], autumn: [25, 2], winter: [34, 3] };
  const frame = frames[name] ?? frames.spring;
  playTo(world, frame[0]);
  const seasonIndex = state.season;
  const lead = SEASON_LEAD[seasonIndex] ?? 'radish';
  dressBeds(world, lead, state.day);
  poseWatering(world);
  return { screen: SCREEN_PLAY, ui: { hoverBed: 7, hoverAction: 'water' } };
}

/** Every scene this file can stage, for the screenshot driver and a quick check. */
export const SCENES = ['spring', 'summer', 'autumn', 'summary', 'winter', 'title', 'end'];
