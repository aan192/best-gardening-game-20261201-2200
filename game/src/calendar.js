// The season's calendar card above the beds: the ten days of the current season, each with the weather
// drawn once for it, today marked in marigold and the days already spent faded; beside them the four
// season chips of the year. The calendar is drawn from the same weather the garden runs on, so what a
// player reads ahead is what the nights will actually do.
import { DAYS_PER_SEASON, LAYOUT, PALETTE, SEASONS, UI_FONT } from './config.js';
import { drawCloud, drawSun } from './art.js';

export function drawCalendar(painter, state) {
  const { x, y, width } = LAYOUT.calendar;
  painter.card(x, y, width, 76, 'rgba(251,244,230,0.95)', PALETTE.cardEdge, 12);
  painter.text(`${SEASONS[state.season]} — the season's ten days`, x + 14, y + 19, 12, PALETTE.inkSoft, 'left', UI_FONT, '700');

  const start = state.season * DAYS_PER_SEASON;
  const cellW = 56;
  const gap = 5;
  for (let index = 0; index < DAYS_PER_SEASON; index += 1) {
    const day = start + index;
    const cellX = x + 14 + index * (cellW + gap);
    const cellY = y + 26;
    const isToday = day === state.day;
    const spent = day < state.day;
    const weather = state.calendar[day].weather;
    painter.card(cellX, cellY, cellW, 40, isToday ? PALETTE.marigold : spent ? 'rgba(188,172,148,0.3)' : '#efe2c8', isToday ? PALETTE.marigoldDeep : 'rgba(160,140,110,0.35)', 7);
    if (weather === 'rain') drawCloud(painter.context, cellX + 17, cellY + 17, 0.56, true);
    else if (weather === 'cloud') drawCloud(painter.context, cellX + 17, cellY + 19, 0.6, false);
    else drawSun(painter.context, cellX + 17, cellY + 20, 0.62);
    painter.text(`${index + 1}`, cellX + cellW - 7, cellY + 37, 11.5, isToday ? '#452a0c' : PALETTE.inkSoft, 'right', UI_FONT, '700');
  }

  // The whole year in four chips: the seasons gone faded, the one in hand in marigold.
  const bandX = x + 660;
  for (let index = 0; index < SEASONS.length; index += 1) {
    const chipX = bandX + index * 44;
    const current = index === state.season;
    const gone = index < state.season;
    painter.card(chipX, y + 30, 38, 34, current ? PALETTE.marigold : gone ? 'rgba(188,172,148,0.3)' : '#efe2c8', current ? PALETTE.marigoldDeep : 'rgba(160,140,110,0.35)', 7);
    painter.text(SEASONS[index][0], chipX + 19, y + 46, 14, current ? '#452a0c' : PALETTE.inkSoft, 'center', 'Georgia, serif', '700');
    painter.text(`${DAYS_PER_SEASON}`, chipX + 19, y + 59, 8.5, current ? 'rgba(69,42,12,0.7)' : PALETTE.faded, 'center');
  }
  painter.text('the year', x + width - 14, y + 19, 10, PALETTE.faded, 'right');
}
