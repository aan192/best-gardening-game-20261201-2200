// The right-hand panel: the chosen seed and its price, the seed tin, the watering can's gauge, today's
// crate and what the cart will pay for it, and the rain barrel that fills the can. It is the
// garden's inventory and its shop in one column, so the beds never have to carry a number.
import { CAN_MAX, CROP_BY_ID, CROPS, LAYOUT, PALETTE, FONT, UI_FONT } from './config.js';
import { drawCrop, drawWateringCan } from './art.js';
import { BARREL } from './layout.js';
import { cartPriceOf, drawSeedTin } from './seedtin.js';

/** What today's crate is worth at the cart's prices in the current season. */
function crateWorth(state) {
  let total = 0;
  for (const crop of CROPS) total += (state.crate[crop.id] ?? 0) * cartPriceOf(crop, state.season);
  return total;
}

export function drawPanel(painter, state) {
  const { x, y, width, height } = LAYOUT.panel;
  painter.card(x, y, width, height, PALETTE.panel, PALETTE.cardEdge, 14);

  painter.text('Seed tin', x + 16, y + 22, 15, PALETTE.ink, 'left', FONT, '700');
  painter.text('Z X A S D W pick a packet', x + width - 16, y + 22, 9.5, PALETTE.faded, 'right');
  const chosen = CROP_BY_ID[state.selected];
  painter.text(`Sowing ${chosen.name} · ${chosen.days} days · ${cartPriceOf(chosen, state.season)}c at the cart now`, x + 16, y + 38, 10, PALETTE.marigoldDeep, 'left', UI_FONT, '600');

  drawSeedTin(painter, state);

  // The can: eight pours, a gauge, and the word that the barrel does the same thing.
  const canY = y + 272;
  painter.card(x + 16, canY, width - 32, 56, PALETTE.card, 'rgba(170,150,120,0.4)', 8);
  drawWateringCan(painter.context, x + 40, canY + 38, 0.8, 0);
  painter.text('Watering can', x + 68, canY + 18, 11.5, PALETTE.ink, 'left', UI_FONT, '700');
  for (let index = 0; index < CAN_MAX; index += 1) {
    const px = x + 68 + index * 28;
    const filled = index < state.can;
    painter.card(px, canY + 24, 24, 15, filled ? PALETTE.water : 'rgba(90,120,140,0.16)', null, 4);
    if (filled) painter.card(px + 3, canY + 26, 8, 5, PALETTE.waterLight, null, 2);
  }
  painter.text(`${state.can} of ${CAN_MAX} pours left`, x + 68, canY + 50, 9.5, PALETTE.inkSoft, 'left');

  // The crate: today's picking, waiting for the cart at dusk.
  const crateY = canY + 64;
  painter.card(x + 16, crateY, width - 32, 84, '#f7eedb', 'rgba(170,150,120,0.4)', 8);
  painter.text("Today's crate", x + 28, crateY + 18, 11.5, PALETTE.ink, 'left', UI_FONT, '700');
  painter.text(`${crateWorth(state)}c at the cart`, x + width - 28, crateY + 18, 10.5, PALETTE.marigoldDeep, 'right', UI_FONT, '700');
  let slot = 0;
  for (const crop of CROPS) {
    const count = state.crate[crop.id] ?? 0;
    if (count <= 0 || slot >= 4) continue;
    const sx = x + 24 + slot * 74;
    drawCrop(painter.context, crop.id, sx + 10, crateY + 70, 0.46, 4, 0);
    painter.text(`×${count}`, sx + 24, crateY + 52, 12.5, PALETTE.ink, 'left', UI_FONT, '700');
    painter.text(crop.name, sx + 24, crateY + 66, 9, PALETTE.inkSoft, 'left');
    slot += 1;
  }
  if (slot === 0) painter.text('Empty — pick something ripe and it waits here.', x + 28, crateY + 56, 10, PALETTE.faded, 'left');

  // The rain barrel at the panel's foot: click it, or press Q, to fill the can.
  const barrel = BARREL;
  const { context } = painter;
  painter.card(barrel.x, barrel.y + 6, barrel.width, barrel.height - 6, PALETTE.woodDark, null, 8);
  painter.card(barrel.x + 3, barrel.y + 10, barrel.width - 6, barrel.height - 14, PALETTE.wood, null, 6);
  painter.card(barrel.x + 7, barrel.y + 10, barrel.width - 14, 9, 'rgba(90,167,196,0.75)', null, 4);
  context.strokeStyle = PALETTE.woodDark;
  context.lineWidth = 2.5;
  for (const band of [0.36, 0.7]) {
    const bandY = barrel.y + 10 + (barrel.height - 14) * band;
    context.beginPath();
    context.moveTo(barrel.x + 2, bandY);
    context.lineTo(barrel.x + barrel.width - 2, bandY);
    context.stroke();
  }
  painter.text('Rain barrel', barrel.x + barrel.width + 12, barrel.y + 28, 11.5, PALETTE.ink, 'left', UI_FONT, '700');
  painter.text('click or Q to fill the can', barrel.x + barrel.width + 12, barrel.y + 44, 10, PALETTE.inkSoft, 'left');
  painter.text(`bed ${state.selectedBed + 1} chosen`, barrel.x + barrel.width + 12, barrel.y + 60, 10, PALETTE.faded, 'left');
}
