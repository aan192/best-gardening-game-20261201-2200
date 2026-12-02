// The three panels that are not the garden itself: the gate's title card, the night's cart summary,
// and the year's close. Each is a paper card over a dimmed garden, so the beds stay visible behind
// the words and the game always looks like the same place.
import { CROPS, FONT, PALETTE, UI_FONT } from './config.js';
import { drawCrop, drawMarigold } from './art.js';
import { seasonName } from './weather.js';

/** The title card: the garden's name, how a year works, the crops drawn ripe, and the way in. */
export function drawTitle(painter, state) {
  const { context } = painter;
  context.fillStyle = 'rgba(34,25,19,0.74)';
  context.fillRect(0, 0, 1280, 720);
  const width = 760;
  const height = 508;
  const x = (1280 - width) / 2;
  const y = 106;
  const centre = 1280 / 2;
  painter.card(x, y, width, height, PALETTE.paper, PALETTE.woodDark, 18);

  drawMarigold(context, centre - 176, y + 92, 1.35);
  painter.text('Marigold Row', centre + 12, y + 84, 48, PALETTE.ink, 'center', FONT, '700');
  painter.text('Twelve beds, four seasons, one year to make them pay.', centre, y + 116, 15.5, PALETTE.inkSoft, 'center', FONT, 'italic');

  const lines = [
    'Sow a seed, water the bed, and let the night grow it.',
    'Water and soil carry from day to day — a dry bed grows',
    'slow, a tired one grows thin. Compost feeds the soil back.',
    '',
    'At dusk the cart buys your crate. Radishes pay in Spring,',
    'pumpkins only in Autumn: sow too late and the days run out',
    'before the fruit does.',
  ];
  for (let index = 0; index < lines.length; index += 1) {
    painter.text(lines[index], centre, y + 150 + index * 21, 13.5, PALETTE.ink, 'center', FONT);
  }

  // The garden's own crops, drawn ripe and large: the title promises what the beds will hold.
  for (let index = 0; index < CROPS.length; index += 1) {
    drawCrop(context, CROPS[index].id, centre - 245 + index * 98, y + 372, 1.1, 4, 0);
  }

  painter.card(centre - 210, y + 386, 420, 42, PALETTE.marigold, PALETTE.marigoldDeep, 10);
  painter.text('Click, or press Space, to open the gate', centre, y + 413, 14.5, '#3d2408', 'center', UI_FONT, '700');
  painter.text('Plant E · Water R · Pick F · Compost C · Refill Q · End day Space', centre, y + 448, 10, PALETTE.faded, 'center');
  painter.text('Clear 1,800 coins by the year’s end to make the Row proud.', centre, y + 470, 10.5, PALETTE.marigoldDeep, 'center', UI_FONT, '600');
}

/** The night's cart: what sold, for how much, and the way to the next day. */
export function drawSummary(painter, state) {
  const summary = state.summary;
  if (summary === null) return;
  const { context } = painter;
  context.fillStyle = 'rgba(34,25,19,0.66)';
  context.fillRect(0, 0, 1280, 720);
  const width = 640;
  const height = 404;
  const x = (1280 - width) / 2;
  const y = (720 - height) / 2;
  const centre = 1280 / 2;
  painter.card(x, y, width, height, PALETTE.paper, PALETTE.woodDark, 16);

  const closed = (summary.day ?? state.day) + 1;
  painter.text(`Night falls on day ${closed}`, centre, y + 44, 27, PALETTE.ink, 'center', FONT, '700');
  // The subtitle looks forward: tomorrow's season is the day the game has already moved to, which
  // is not the same season on a season's last night.
  const ahead = `${seasonName(state.day)} · ${summary.weather ?? 'clear'} tomorrow`;
  painter.text(ahead, centre, y + 68, 12.5, PALETTE.inkSoft, 'center', FONT, 'italic');

  painter.text('The cart came by at dusk', x + 36, y + 100, 11.5, PALETTE.faded, 'left', UI_FONT, '700');
  if (summary.lines.length === 0) {
    painter.text('Nothing in the crate — the cart moved on.', x + 36, y + 126, 13, PALETTE.warning, 'left');
  } else {
    for (let index = 0; index < summary.lines.length && index < 5; index += 1) {
      painter.text(summary.lines[index], x + 36, y + 126 + index * 23, 13, PALETTE.ink, 'left');
    }
  }
  const revenueY = y + 126 + Math.max(1, Math.min(5, summary.lines.length)) * 23 + 10;
  context.strokeStyle = 'rgba(170,150,120,0.6)';
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(x + 36, revenueY - 14);
  context.lineTo(x + width - 36, revenueY - 14);
  context.stroke();
  painter.text(`Sold for ${summary.revenue}c`, x + 36, revenueY + 6, 16, PALETTE.marigoldDeep, 'left', FONT, '700');
  painter.text(`${summary.ripened} ripened overnight`, x + width - 36, revenueY + 6, 12, PALETTE.inkSoft, 'right');

  painter.text(`Coins ${state.coins} · best year ${state.best}`, centre, y + height - 74, 12.5, PALETTE.ink, 'center', UI_FONT, '600');
  painter.card(centre - 160, y + height - 56, 320, 40, PALETTE.marigold, PALETTE.marigoldDeep, 9);
  painter.text('Begin the new day — Space', centre, y + height - 30, 13.5, '#3d2408', 'center', UI_FONT, '700');
}

/** The year's close: the final score, a verdict on it, and the way to a new year. */
export function drawYearEnd(painter, state) {
  const { context } = painter;
  context.fillStyle = 'rgba(34,25,19,0.8)';
  context.fillRect(0, 0, 1280, 720);
  const width = 700;
  const height = 424;
  const x = (1280 - width) / 2;
  const y = (720 - height) / 2;
  const centre = 1280 / 2;
  painter.card(x, y, width, height, PALETTE.paper, PALETTE.woodDark, 18);

  drawMarigold(context, centre, y + 66, 1.5);
  painter.text('The year closes', centre, y + 124, 36, PALETTE.ink, 'center', FONT, '700');
  const final = state.summary?.final ?? state.coins;
  const verdict =
    final >= 2400 ? 'A legendary year on Marigold Row.' : final >= 1800 ? 'A fine year — the Row is proud.' : final >= 1100 ? 'A good first year in the soil.' : 'A quiet year. The beds will keep.';
  painter.text(verdict, centre, y + 156, 15.5, PALETTE.marigoldDeep, 'center', FONT, 'italic');
  painter.text(`${final}`, centre, y + 240, 58, PALETTE.ink, 'center', FONT, '700');
  painter.text('coins banked, crate and all', centre, y + 266, 12.5, PALETTE.inkSoft, 'center');
  painter.text(`Best year so far: ${state.best}`, centre, y + 300, 12.5, PALETTE.inkSoft, 'center', UI_FONT, '600');
  painter.card(centre - 170, y + 328, 340, 42, PALETTE.marigold, PALETTE.marigoldDeep, 10);
  painter.text('Sow a new year — Space', centre, y + 355, 14.5, '#3d2408', 'center', UI_FONT, '700');
}
