// Where every interactive thing on the garden's screen sits, in the field's own 1280x720
// coordinates, and how a pointer becomes a target. The renderer paints from these boxes and the
// input layer hit-tests the same boxes, so a button is always drawn where it is clicked. Nothing
// here draws and nothing here keeps state.
import { BED_COUNT, CROPS, LAYOUT } from './config.js';

const BEDS = LAYOUT.beds;

/** The twelve beds, in reading order: bed 0 top-left, bed 11 bottom-right. */
export const BED_BOXES = [];
for (let row = 0; row < BEDS.rows; row += 1) {
  for (let col = 0; col < BEDS.cols; col += 1) {
    BED_BOXES.push({
      index: BED_BOXES.length,
      x: BEDS.originX + col * (BEDS.width + BEDS.gapX),
      y: BEDS.originY + row * (BEDS.height + BEDS.gapY),
      width: BEDS.width,
      height: BEDS.height,
    });
  }
}

/** The soil inside a bed, where a plant stands and the pointer's water lands. */
export function soilBox(bed) {
  return { x: bed.x + 10, y: bed.y + 34, width: bed.width - 20, height: bed.height - 44 };
}

/** The seed tin: six cards in two columns, each card a crop. */
export const SEED_CARDS = CROPS.map((crop, index) => ({
  crop,
  index,
  x: LAYOUT.panel.x + 18 + (index % 2) * 150,
  y: LAYOUT.panel.y + 54 + Math.floor(index / 2) * 74,
  width: 140,
  height: 66,
}));

/** The little buy button at the foot of each seed card: one packet, no energy spent. */
export const BUY_BUTTONS = SEED_CARDS.map((card) => ({
  crop: card.crop,
  x: card.x + card.width - 46,
  y: card.y + card.height - 24,
  width: 40,
  height: 20,
}));

/** The row of actions along the bottom, each with the key that does the same. */
const ACTIONS = [
  { action: 'plant', label: 'Plant', key: 'E', hint: 'sow the chosen seed' },
  { action: 'water', label: 'Water', key: 'R', hint: 'one pour from the can' },
  { action: 'pick', label: 'Pick', key: 'F', hint: 'harvest into the crate' },
  { action: 'compost', label: 'Compost', key: 'C', hint: '2 energy, feeds the soil' },
  { action: 'refill', label: 'Refill can', key: 'Q', hint: 'fill at the barrel' },
  { action: 'end', label: 'End day', key: 'Space', hint: 'cart buys, night passes' },
];

export const ACTION_BUTTONS = ACTIONS.map((entry, index) => ({
  ...entry,
  x: LAYOUT.footer.x + index * 141,
  y: LAYOUT.footer.y,
  width: 130,
  height: LAYOUT.footer.height,
}));

/** The newest log line sits in the footer's free right end, beside the action buttons. */
export const LOG_BOX = { x: 890, y: LAYOUT.footer.y, width: 350, height: LAYOUT.footer.height };

/** The barrel by the panel, clicked to refill the can. */
export const BARREL = {
  x: LAYOUT.panel.x + 16, y: LAYOUT.panel.y + LAYOUT.panel.height - 92,
  width: 62, height: 84,
};

function inside(box, point) {
  return point.x >= box.x && point.x <= box.x + box.width && point.y >= box.y && point.y <= box.y + box.height;
}

/** The bed under a point, or -1 for none. */
export function bedAt(point) {
  for (const bed of BED_BOXES) if (inside(bed, point)) return bed.index;
  return -1;
}

/** The seed card under a point, or -1. */
export function seedCardAt(point) {
  for (const card of SEED_CARDS) if (inside(card, point)) return card.index;
  return -1;
}

/** The buy button under a point, or -1 (checked before the cards, since it sits inside a card). */
export function buyAt(point) {
  for (let index = 0; index < BUY_BUTTONS.length; index += 1) if (inside(BUY_BUTTONS[index], point)) return index;
  return -1;
}

/** The action button under a point, or null. */
export function actionAt(point) {
  for (const button of ACTION_BUTTONS) if (inside(button, point)) return button.action;
  return null;
}

/** True when the point is on the barrel. */
export function onBarrel(point) {
  return inside(BARREL, point);
}

/** The bed's own box, for anything that needs to place something relative to one bed. */
export function bedBoxAt(index) {
  if (index < 0 || index >= BED_COUNT) return null;
  return BED_BOXES[index];
}
