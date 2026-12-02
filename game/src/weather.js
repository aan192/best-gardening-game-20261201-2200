// The year's calendar: forty days, four seasons of ten, each day with a weather drawn once from the
// seed. Nothing here mutates: the calendar is made at boot and read by the garden (rain soaks the
// beds and saves a refill) and by the renderer (the strip along the top and the calendar cards).
import { DAYS_PER_SEASON, SEASONS, WEATHER } from './config.js';

/** The season a day index falls in, 0 to 3. */
function seasonOf(day) {
  return Math.floor(day / DAYS_PER_SEASON) % SEASONS.length;
}

/** The season's name for a day index. */
export function seasonName(day) {
  return SEASONS[seasonOf(day)];
}

/** The year's last day index (the game is over once it is harvested and closed). */
export const LAST_DAY = SEASONS.length * DAYS_PER_SEASON - 1;

/**
 * Build the whole year up front: one weather per day. Rain is likelier in Spring and Autumn, sun in
 * Summer, cloud in Winter; a season opens on a fair day so the first days of a year are gentle.
 */
export function createCalendar(random) {
  const days = [];
  for (let day = 0; day <= LAST_DAY; day += 1) {
    const season = seasonOf(day);
    const intoSeason = day % DAYS_PER_SEASON;
    let weights;
    if (season === 0) weights = [0.5, 0.28, 0.22];
    else if (season === 1) weights = [0.66, 0.2, 0.14];
    else if (season === 2) weights = [0.4, 0.3, 0.3];
    else weights = [0.36, 0.5, 0.14];
    if (intoSeason === 0) weights = [1, 0, 0];
    if (intoSeason === 1) weights = [0.7, 0.3, 0];
    const roll = random();
    let acc = 0;
    let index = 0;
    for (let i = 0; i < weights.length; i += 1) {
      acc += weights[i];
      if (roll <= acc) {
        index = i;
        break;
      }
      index = weights.length - 1;
    }
    days.push({ index: day, season, weather: WEATHER[index].id, rainy: WEATHER[index].id === 'rain' });
  }
  return days;
}

/** The weather record for a day's index, clamped to the year. */
export function weatherOf(calendar, day) {
  const clamped = Math.max(0, Math.min(LAST_DAY, day));
  return WEATHER.find((entry) => entry.id === calendar[clamped].weather) ?? WEATHER[0];
}