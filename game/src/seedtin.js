// The six seed cards and their buy buttons: what the tin holds, what each packet costs and how many
// days the crop needs, and which of them the current season pays best for (a marigold dot). One
// card is chosen — a click, a letter key, or the sowing after a harvest picks it — and the chosen
// card is what Plant sows.
import { FONT, PALETTE, SEASONS, UI_FONT } from './config.js';
import { drawCrop } from './art.js';
import { BUY_BUTTONS, SEED_CARDS } from './layout.js';

/** What the cart pays for one of this crop in the given season, in coins. */
export function cartPriceOf(crop, season) {
  return Math.round(crop.price * (crop.seasons.includes(SEASONS[season]) ? 1.35 : 1));
}

export function drawSeedTin(painter, state) {
  for (const seedCard of SEED_CARDS) {
    const crop = seedCard.crop;
    const own = state.seeds[crop.id] ?? 0;
    const isChosen = state.selected === crop.id;
    const inSeason = crop.seasons.includes(SEASONS[state.season]);
    painter.card(seedCard.x, seedCard.y, seedCard.width, seedCard.height, isChosen ? '#fdf7e6' : PALETTE.card, isChosen ? PALETTE.marigold : 'rgba(170,150,120,0.45)', 8);
    if (isChosen) painter.outline(seedCard.x, seedCard.y, seedCard.width, seedCard.height, PALETTE.marigold, 2.5, 8);

    drawCrop(painter.context, crop.id, seedCard.x + 22, seedCard.y + 58, 0.58, 4, 0);
    painter.text(crop.name, seedCard.x + 42, seedCard.y + 18, 12.5, PALETTE.ink, 'left', FONT, '700');
    painter.text(`${crop.days}d · ${crop.seedCost}c seed`, seedCard.x + 42, seedCard.y + 31, 9.5, PALETTE.inkSoft, 'left');
    painter.text(own > 0 ? `${own} in tin` : 'tin empty', seedCard.x + 42, seedCard.y + 43, 9.5, own > 0 ? PALETTE.moss : PALETTE.warning, 'left', UI_FONT, '600');
    if (inSeason) {
      painter.context.fillStyle = PALETTE.marigold;
      painter.context.beginPath();
      painter.context.arc(seedCard.x + seedCard.width - 10, seedCard.y + 10, 3.5, 0, Math.PI * 2);
      painter.context.fill();
    }
  }

  for (const button of BUY_BUTTONS) {
    const affordable = state.coins >= button.crop.seedCost;
    painter.card(button.x, button.y, button.width, button.height, affordable ? PALETTE.marigold : 'rgba(184,164,134,0.4)', null, 6);
    painter.text(`+${button.crop.seedCost}c`, button.x + button.width / 2, button.y + 13, 9.5, affordable ? '#452a0c' : 'rgba(80,60,40,0.5)', 'center', UI_FONT, '700');
  }
}