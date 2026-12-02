// The garden's rules and state, with no drawing and no browser in it: the twelve beds, what each one
// holds, the water and the soil that carry from one day to the next, the seed tin and the harvest
// crate, the day's energy and the watering can, the year's calendar and the cart that buys at dusk.
// step() advances the clock; every hand action (plant, water, harvest, compost, buy, end the day)
// is one call that returns what happened, so the caller never reaches inside. Nothing here draws.
import {
  BED_COUNT,
  CAN_MAX,
  COST,
  CROP_BY_ID,
  CROPS,
  DAYS_PER_SEASON,
  ENERGY_MAX,
  IN_SEASON_BONUS,
  RICH_YIELD_AT,
  SEASONS,
  SOIL,
  START_COINS,
  START_SEEDS,
} from './config.js';
import { createCalendar, LAST_DAY, weatherOf } from './weather.js';

/** Why an action was refused, so the interface can say it in the garden's own voice. */
const REFUSED = {
  energy: 'Too tired. End the day and rest.',
  seeds: 'No seeds of that crop left. Buy some at the stall.',
  can: 'The can is empty. Refill it at the barrel.',
  growing: 'Still growing. Water it and let the night pass.',
  occupied: 'Something is already growing here.',
  empty: 'Nothing planted in this bed.',
  coins: 'Not enough coins for that seed.',
  weeds: 'A bed this tired needs compost before it will grow well.',
};

/** A crop's stage for drawing: 0 seed in soil, 1 sprout, 2 leaf, 3 in bud, 4 ready to pick. */
export function cropStage(crop) {
  if (crop === null) return 0;
  const ratio = crop.growth / CROP_BY_ID[crop.id].days;
  if (ratio >= 1) return 4;
  if (ratio >= 0.66) return 3;
  if (ratio >= 0.33) return 2;
  return 1;
}

/** The price the cart pays for one item of a crop on a given day's season. */
function cartPrice(cropId, season) {
  const crop = CROP_BY_ID[cropId];
  const inSeason = crop.seasons.includes(SEASONS[season]);
  return Math.round(crop.price * (inSeason ? IN_SEASON_BONUS : 1));
}

export function createWorld(random) {
  const calendar = createCalendar(random);
  const beds = [];
  for (let index = 0; index < BED_COUNT; index += 1) {
    beds.push({ index, fertility: SOIL.startFertility, moisture: 40, crop: null, justHarvested: 0 });
  }
  const state = {
    calendar,
    day: 0,
    season: 0,
    weather: calendar[0].weather,
    energy: ENERGY_MAX,
    coins: START_COINS,
    can: CAN_MAX,
    selected: CROPS[0].id,
    seeds: { ...START_SEEDS },
    crate: {},
    beds,
    phase: 'play',
    score: 0,
    best: 0,
    log: [],
    summary: null,
    ripened: 0,
    selectedBed: 0,
    pourClock: 0,
    clock: 0,
  };

  function pushLog(text, tone) {
    state.log.push({ text, tone: tone ?? 'plain', day: state.day });
    if (state.log.length > 6) state.log.shift();
  }

  /** The crate's worth at today's cart prices. */
  function crateValue() {
    let total = 0;
    for (const crop of CROPS) total += (state.crate[crop.id] ?? 0) * cartPrice(crop.id, state.season);
    return total;
  }

  function score() {
    let grown = 0;
    for (const crop of CROPS) grown += state.crate[crop.id] ?? 0;
    return state.coins + Math.round(crateValue()) + state.pickedTotal * 2;
  }

  function reset() {
    state.day = 0;
    state.season = 0;
    state.weather = calendar[0].weather;
    state.energy = ENERGY_MAX;
    state.coins = START_COINS;
    state.can = CAN_MAX;
    state.selected = CROPS[0].id;
    state.seeds = { ...START_SEEDS };
    state.crate = {};
    state.phase = 'play';
    state.log = [];
    state.summary = null;
    state.earnedTotal = 0;
    state.pickedTotal = 0;
    state.ripened = 0;
    state.clock = 0;
    for (let index = 0; index < beds.length; index += 1) {
      const bed = beds[index];
      bed.fertility = SOIL.startFertility;
      bed.moisture = 40;
      bed.crop = null;
      bed.justHarvested = 0;
    }
    // The year opens with a few young plants in the ground, so the first day has something to tend.
    const opening = ['radish', 'radish', 'lettuce', 'carrot', 'lettuce', 'radish'];
    for (let index = 0; index < opening.length; index += 1) {
      const bed = beds[index];
      bed.crop = { id: opening[index], growth: 0.5 };
      bed.moisture = 58;
      bed.fertility -= SOIL.plantCost;
    }
    pushLog('The gate opens on a new year. Six young plants are already in.', 'good');
  }

  /** Spend energy; false (and nothing spent) when the day has none left for it. */
  function pay(cost) {
    if (state.energy < cost) {
      pushLog(REFUSED.energy, 'bad');
      return false;
    }
    state.energy -= cost;
    return true;
  }

  /**
   * Put the selected seed into a bed. The seed comes out of the tin and the soil gives up a little
   * of its goodness; a bed too poor to feed it is refused.
   */
  function plant(index) {
    const bed = beds[index];
    if (bed === undefined) return { ok: false, why: REFUSED.empty };
    if (bed.crop !== null) return { ok: false, why: REFUSED.occupied };
    const seed = state.selected;
    if ((state.seeds[seed] ?? 0) <= 0) return { ok: false, why: REFUSED.seeds };
    if (bed.fertility < SOIL.poorBelow) return { ok: false, why: REFUSED.weeds };
    if (!pay(COST.plant)) return { ok: false, why: REFUSED.energy };
    state.seeds[seed] -= 1;
    bed.crop = { id: seed, growth: 0 };
    bed.fertility = Math.max(0, bed.fertility - SOIL.plantCost);
    bed.justHarvested = 0;
    pushLog(`${CROP_BY_ID[seed].name} sown in bed ${index + 1}.`, 'plain');
    return { ok: true, bed: index };
  }

  /** Pour the can on a bed: the soil holds the water through the night, and a crop drinks it. */
  function water(index) {
    const bed = beds[index];
    if (bed === undefined) return { ok: false, why: REFUSED.empty };
    if (state.can <= 0) return { ok: false, why: REFUSED.can };
    if (!pay(COST.water)) return { ok: false, why: REFUSED.energy };
    state.can -= 1;
    bed.moisture = Math.min(SOIL.moistureMax, bed.moisture + SOIL.pour);
    return { ok: true, bed: index };
  }

  /** Pick a ripe bed into the crate; a fruiting crop keeps its plant and sets the next fruit later. */
  function harvest(index) {
    const bed = beds[index];
    if (bed === undefined) return { ok: false, why: REFUSED.empty };
    const crop = bed.crop;
    if (crop === null) return { ok: false, why: REFUSED.empty };
    if (cropStage(crop) < 4) return { ok: false, why: REFUSED.growing };
    if (!pay(COST.harvest)) return { ok: false, why: REFUSED.energy };
    const def = CROP_BY_ID[crop.id];
    let yieldCount = 1 + (bed.fertility >= RICH_YIELD_AT ? 1 : 0);
    if (state.weather === 'rain') yieldCount += 0;
    state.crate[crop.id] = (state.crate[crop.id] ?? 0) + yieldCount;
    state.pickedTotal += yieldCount;
    bed.fertility = Math.max(0, bed.fertility - SOIL.harvestCost);
    if (def.regrow > 0) {
      crop.growth = Math.max(0, def.days - def.regrow);
      bed.justHarvested = 1;
      pushLog(`Picked ${yieldCount} ${yieldCount === 1 ? def.name : def.plural}. The plant stays in for the next fruit.`, 'good');
    } else {
      bed.crop = null;
      bed.justHarvested = 1;
      pushLog(`Picked ${yieldCount} ${yieldCount === 1 ? def.name : def.plural}. The bed is clear.`, 'good');
    }
    return { ok: true, bed: index, yield: yieldCount };
  }

  /** Turn the bed's tired soil over with compost: a cost in energy, a night of it, and the soil recovers. */
  function compost(index) {
    const bed = beds[index];
    if (bed === undefined) return { ok: false, why: REFUSED.empty };
    if (!pay(SOIL.compostCost)) return { ok: false, why: REFUSED.energy };
    bed.fertility = Math.min(SOIL.fertilityMax, bed.fertility + SOIL.compostGain);
    pushLog(`Compost worked into bed ${index + 1}.`, 'good');
    return { ok: true, bed: index };
  }

  /** Fill the can at the barrel. */
  function refill() {
    if (state.can >= CAN_MAX) return { ok: false, why: 'The can is already full.' };
    if (!pay(COST.refill)) return { ok: false, why: REFUSED.energy };
    state.can = CAN_MAX;
    pushLog('Can filled at the barrel.', 'plain');
    return { ok: true };
  }

  /** Buy one seed packet from the stall: coins out, a seed in the tin, no energy spent. */
  function buySeed(cropId) {
    const crop = CROP_BY_ID[cropId];
    if (crop === undefined) return { ok: false, why: REFUSED.empty };
    if (state.coins < crop.seedCost) {
      pushLog(REFUSED.coins, 'bad');
      return { ok: false, why: REFUSED.coins };
    }
    state.coins -= crop.seedCost;
    state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
    pushLog(`Bought 1 ${crop.name} seed for ${crop.seedCost}c.`, 'plain');
    return { ok: true };
  }

  function selectSeed(cropId) {
    if (CROP_BY_ID[cropId] !== undefined) state.selected = cropId;
  }

  /**
   * Close the day: the cart buys the crate at the day's prices, every crop drinks what the soil
   * holds (a whole day's growth for a well-watered bed, half or a quarter for a drier one), the
   * night dries the ground, a fallow bed recovers, tomorrow's rain soaks the beds, and the summary
   * is written for the panel that opens before the next day.
   */
  function endDay() {
    if (state.phase !== 'play') return { ok: false };
    const weatherEnding = weatherOf(calendar, state.day);
    const lines = [];
    let revenue = 0;
    for (const crop of CROPS) {
      const count = state.crate[crop.id] ?? 0;
      if (count <= 0) continue;
      const unit = cartPrice(crop.id, state.season);
      revenue += count * unit;
      lines.push(`${count} × ${count === 1 ? crop.name : crop.plural} at ${unit}c — ${count * unit}c`);
    }
    state.coins += revenue;
    state.earnedTotal += revenue;
    state.crate = {};

    for (const bed of beds) {
      if (bed.crop === null) {
        bed.fertility = Math.min(SOIL.fertilityMax, bed.fertility + SOIL.fallowGain);
        bed.moisture = Math.max(0, bed.moisture - SOIL.nightDry * Math.max(0.35, weatherEnding.dry));
        continue;
      }
      const before = bed.crop.growth;
      const good = bed.moisture >= SOIL.drinkForFull;
      const half = bed.moisture >= SOIL.drinkForHalf;
      let gained = good ? 1 : half ? 0.5 : 0.25;
      if (bed.fertility < SOIL.poorBelow) gained *= 0.7;
      bed.crop.growth += gained;
      const drink = good ? SOIL.drinkForFull : half ? SOIL.drinkForHalf : SOIL.drinkForHalf / 2;
      bed.moisture = Math.max(0, bed.moisture - drink - SOIL.nightDry * Math.max(0.35, weatherEnding.dry));
      bed.justHarvested = 0;
      if (before < CROP_BY_ID[bed.crop.id].days && bed.crop.growth >= CROP_BY_ID[bed.crop.id].days) state.ripened = (state.ripened ?? 0) + 1;
    }

    state.day += 1;
    if (state.day > LAST_DAY) {
      state.phase = 'over';
      state.summary = { revenue, lines, ripened: state.ripened ?? 0, final: score(), day: LAST_DAY, weather: 'a new year' };
      return { ok: true, over: true };
    }
    state.season = Math.floor(state.day / DAYS_PER_SEASON) % SEASONS.length;
    const weather = weatherOf(calendar, state.day);
    state.weather = weather.id;
    if (weather.soaks) {
      for (const bed of beds) bed.moisture = Math.min(SOIL.moistureMax, bed.moisture + weather.soaks);
    }
    state.energy = ENERGY_MAX;
    state.can = CAN_MAX;
    // The cart's ledger for the day just closed, for the summary panel that opens before tomorrow.
    state.summary = { revenue, lines, ripened: state.ripened ?? 0, day: state.day - 1, weather: weather.name };
    state.phase = 'summary';
    state.ripened = 0;
    return { ok: true };
  }

  /** After the summary panel has been read, open the new day. */
  function beginDay() {
    if (state.phase === 'summary') {
      state.phase = 'play';
      state.summary = null;
    }
    return state.phase;
  }

  state.earnedTotal = 0;
  state.pickedTotal = 0;
  reset();
  return {
    state,
    calendar,
    reset,
    plant,
    water,
    harvest,
    compost,
    refill,
    buySeed,
    selectSeed,
    endDay,
    beginDay,
    crateValue,
    score,
    cropStage,
  };
}
