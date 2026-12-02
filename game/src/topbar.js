// The top bar: the garden's name, the day and season, the weather that shaped last night, the coins
// in the tin and the day's remaining energy. It is the first thing a player reads, so it is drawn
// last of the three bands and never covered by anything.
import { DAYS_PER_SEASON, ENERGY_MAX, FONT, LAYOUT, PALETTE, SEASONS, UI_FONT } from './config.js';
import { seasonName } from './weather.js';
import { drawCloud, drawMarigold, drawSun } from './art.js';

export function drawTopBar(painter, state) {
  const { width, height } = LAYOUT.topBar;
  const { context } = painter;
  context.fillStyle = '#33261e';
  context.fillRect(0, 0, width, height);
  context.fillStyle = 'rgba(255,240,214,0.07)';
  context.fillRect(0, height - 7, width, 7);

  drawMarigold(context, 52, 68, 1.15);
  painter.text('Marigold Row', 78, 44, 29, PALETTE.paper, 'left', FONT, '700');
  painter.text('a year in twelve beds', 80, 66, 12.5, 'rgba(246,236,217,0.6)', 'left', FONT, 'italic');

  // Today, in the largest hand: the year's clock. Past the last day there is no today, so the bar
  // says the year is over rather than count a day 41 that does not exist.
  const over = state.phase === 'over';
  painter.text(over ? 'The year is over' : `Day ${state.day + 1} of ${DAYS_PER_SEASON * SEASONS.length}`, 306, 42, over ? 22 : 24, PALETTE.paper, 'left', FONT, '700');
  if (over) {
    painter.text('forty days, counted and sold', 306, 66, 12.5, PALETTE.marigold, 'left', UI_FONT, '600');
  } else {
    const left = DAYS_PER_SEASON - (state.day % DAYS_PER_SEASON);
    painter.text(`${seasonName(state.day)} · ${left} day${left === 1 ? '' : 's'} left in the season`, 306, 66, 12.5, PALETTE.marigold, 'left', UI_FONT, '600');
  }

  // The weather tile: what last night did to the soil, and what the day ahead will do.
  const tileX = 620;
  painter.card(tileX, 20, 178, 56, 'rgba(246,236,217,0.10)', 'rgba(246,236,217,0.18)', 10);
  if (state.weather === 'rain') drawCloud(context, tileX + 30, 42, 1.0, true);
  else if (state.weather === 'cloud') drawCloud(context, tileX + 30, 44, 1.05, false);
  else drawSun(context, tileX + 30, 46, 1.05);
  const weatherTop = state.weather === 'rain' ? 'Rain' : state.weather === 'cloud' ? 'Cloud' : 'Sun';
  const weatherNote = state.weather === 'rain' ? 'soaks every bed' : state.weather === 'cloud' ? 'beds dry slowly' : 'beds dry fast';
  painter.text(weatherTop, tileX + 58, 42, 14, PALETTE.paper, 'left', UI_FONT, '700');
  painter.text(weatherNote, tileX + 58, 58, 11, 'rgba(246,236,217,0.62)', 'left');

  // The tin's coins.
  context.fillStyle = PALETTE.marigold;
  context.beginPath();
  context.arc(1150, 40, 12, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = PALETTE.marigoldDeep;
  context.beginPath();
  context.arc(1150, 40, 6, 0, Math.PI * 2);
  context.fill();
  painter.text(`${state.coins}c`, 1168, 48, 24, PALETTE.paper, 'left', FONT, '700');
  painter.text('coins', 1168, 64, 10.5, 'rgba(246,236,217,0.55)', 'left');

  // The day's energy: fourteen pips, the spent ones hollowed out.
  painter.text('Energy', 832, 30, 11, 'rgba(246,236,217,0.6)', 'left', UI_FONT, '600');
  for (let index = 0; index < ENERGY_MAX; index += 1) {
    const filled = index < state.energy;
    const color = filled ? (state.energy <= 3 ? PALETTE.warning : PALETTE.grassLight) : 'rgba(246,236,217,0.14)';
    painter.card(832 + index * 19, 36, 14, 22, color, null, 4);
  }
  painter.text(`${state.energy} of ${ENERGY_MAX} left today`, 832, 74, 10.5, 'rgba(246,236,217,0.55)', 'left');
}
