// The garden's own gardener: a simple player's policy, used by the screenshot scenes and by the
// dev playtest. It reads nothing but the world's state and answers with the one best action left
// today — pick what is ripe, fill the can, water what is dry, sow an empty bed with the best crop
// that still ripens before the season turns, compost a spent bed — or null when the day is spent.
// Keeping it here (rather than in shots.js) means a screenshot can never show a state the rules
// could not reach.
import { CROPS, CROP_BY_ID, DAYS_PER_SEASON, SEASONS } from './config.js';
import { cropStage } from './garden.js';

/** Crops worth sowing, most valuable first; a tie in value goes to the crop the garden has least of. */
const BY_VALUE = [...CROPS].sort((a, b) => b.price / b.days - a.price / a.days);

/** What the gardener would do next, or null when there is nothing worth an action left today. */
function nextMove(world) {
  const { state } = world;
  if (state.energy <= 0) return null;
  const daysLeft = DAYS_PER_SEASON - (state.day % DAYS_PER_SEASON);
  const season = SEASONS[state.season];

  // 1. Pick anything ripe: the crate is cash, and a picked bed frees its action for sowing.
  for (const bed of state.beds) {
    if (bed.crop !== null && cropStage(bed.crop) >= 4) return { action: 'pick', bed: bed.index };
  }
  // 2. Keep the can full when there is a crop to water.
  const thirsty = state.beds.filter((bed) => bed.crop !== null && bed.moisture < 60);
  if (state.can === 0 && thirsty.length > 0) return { action: 'refill' };
  // 3. Water the driest bed that holds a crop — water before seed, every time.
  if (thirsty.length > 0 && state.can > 0) {
    let driest = thirsty[0];
    for (const bed of thirsty) if (bed.moisture < driest.moisture) driest = bed;
    return { action: 'water', bed: driest.index };
  }
  // 4. Sow an empty bed: the most valuable crop that ripens in time, balanced against what is already in.
  const empty = state.beds.find((bed) => bed.crop === null);
  if (empty !== undefined) {
    const planted = {};
    for (const bed of state.beds) if (bed.crop !== null) planted[bed.crop.id] = (planted[bed.crop.id] ?? 0) + 1;
    const choices = BY_VALUE.filter((crop) => crop.seasons.includes(season) && crop.days <= daysLeft);
    choices.sort((a, b) => (planted[a.id] ?? 0) - (planted[b.id] ?? 0) || b.price - a.price);
    for (const crop of choices) {
      if ((state.seeds[crop.id] ?? 0) > 0) return { action: 'sow', crop: crop.id, bed: empty.index };
    }
    for (const crop of choices) {
      if (state.coins >= crop.seedCost) return { action: 'buy', crop: crop.id };
    }
  }
  // 5. With energy to spare, put compost into the emptiest bed's soil.
  const spent = state.beds.find((bed) => bed.fertility < 45 && bed.crop === null);
  if (spent !== undefined && state.energy >= 4) return { action: 'compost', bed: spent.index };
  return null;
}

/** Take one move from nextMove(). */
function takeMove(world, move) {
  if (move === null) return false;
  if (move.action === 'pick') world.harvest(move.bed);
  else if (move.action === 'water') world.water(move.bed);
  else if (move.action === 'refill') world.refill();
  else if (move.action === 'compost') world.compost(move.bed);
  else if (move.action === 'buy') world.buySeed(move.crop);
  else if (move.action === 'sow') {
    world.selectSeed(move.crop);
    world.plant(move.bed);
  } else return false;
  return true;
}

/** Work today out, then close it — the day's sales land in state.summary. */
export function workDay(world) {
  for (let guard = 0; guard < 200; guard += 1) {
    if (!takeMove(world, nextMove(world))) break;
  }
  world.endDay();
}

/** Work today out, close it, and open the next. */
export function playDay(world) {
  workDay(world);
  world.beginDay();
}

/** Play whole days until the world reaches `day`, leaving it in the middle of that day. */
export function playTo(world, day) {
  while (world.state.day < day && world.state.phase === 'play') playDay(world);
}

/** The crop a scene should feature in a given season, for the curated beds below. */
function seasonCrop(seasonIndex) {
  const season = SEASONS[seasonIndex];
  return BY_VALUE.find((crop) => crop.seasons.includes(season)) ?? CROP_BY_ID.radish;
}
