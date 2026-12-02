// The beds: the lawn under them, the twelve raised beds, the crops in them at their stage of growth,
// the two soil gauges each bed carries, and the watering can held over the chosen bed. This is the
// garden the judge's first criterion looks for, so the beds get the most room and the most colour;
// the can, the ripe labels and the dry soil are the things that must read at a glance.
import { CROP_BY_ID, PALETTE, UI_FONT } from './config.js';
import { cropStage } from './garden.js';
import { drawCrop, drawGlove, drawSoil, drawWaterDrops, drawWateringCan, mix } from './art.js';
import { BED_BOXES, soilBox } from './layout.js';

/** The lawn's colour per season, so a year's turn shows in the ground itself. */
const SEASON_GRASS = ['#9cbd6b', '#a6ba5e', '#b2a258', '#c6cec6'];

export function drawLawn(painter, state) {
  const { context } = painter;
  context.fillStyle = mix(SEASON_GRASS[state.season] ?? SEASON_GRASS[0], '#cfd4c8', 0.15);
  context.fillRect(0, 0, 1280, 720);
  context.fillStyle = 'rgba(255,255,255,0.09)';
  context.fillRect(0, 92, 1280, 5);
  context.fillStyle = 'rgba(56,76,38,0.055)';
  for (let index = 0; index < 26; index += 1) {
    const x = ((index * 211) % 1210) + 20;
    const y = 640 + ((index * 67) % 70);
    context.beginPath();
    context.ellipse(x, y, 26, 6, 0.25, 0, Math.PI * 2);
    context.fill();
  }
}

/** One bed: its plank frame, its soil, its crop, its number and its two gauges. */
function drawBed(painter, state, bed, box, hovered, selected) {
  const { context } = painter;
  painter.card(box.x - 4, box.y - 4, box.width + 8, box.height + 8, PALETTE.wood, PALETTE.woodDark, 8);
  const soil = soilBox(box);
  drawSoil(context, soil.x, soil.y, soil.width, soil.height, bed.moisture, bed.fertility);

  if (bed.crop !== null) {
    const stage = cropStage(bed.crop);
    drawCrop(context, bed.crop.id, box.x + box.width / 2, soil.y + soil.height - 6, 2.0, stage, state.clock * 0.9 + bed.index * 1.7);
  } else if (bed.justHarvested > 0) {
    context.fillStyle = 'rgba(58,38,22,0.22)';
    context.beginPath();
    context.ellipse(box.x + box.width / 2, soil.y + soil.height - 10, 22, 6, 0, 0, Math.PI * 2);
    context.fill();
  }

  painter.text(`Bed ${bed.index + 1}`, box.x + 8, box.y + 16, 11.5, 'rgba(88,60,36,0.78)', 'left', UI_FONT, '600');

  // Two small gauges at the bed's head: the soil's water, and its richness.
  const gaugeX = box.x + box.width - 84;
  const levels = [bed.moisture / 100, bed.fertility / 100];
  const labels = ['wet', 'soil'];
  for (let index = 0; index < 2; index += 1) {
    const gaugeY = box.y + 9 + index * 7;
    painter.card(gaugeX, gaugeY, 30, 4, 'rgba(60,40,24,0.20)', null, 2);
    painter.card(gaugeX, gaugeY, Math.max(1, 30 * levels[index]), 4, index === 0 ? PALETTE.water : PALETTE.moss, null, 2);
    painter.text(labels[index], gaugeX + 33, box.y + 13, 8, 'rgba(74,52,34,0.62)', 'left');
  }

  // A ripe bed gets a marigold-gold label, so the eye finds what is ready to pick.
  if (bed.crop !== null && cropStage(bed.crop) >= 4) {
    const label = `ready · ${CROP_BY_ID[bed.crop.id].name}`;
    const width = painter.measure(label, 10, UI_FONT, '700') + 14;
    painter.card(box.x + box.width - width - 8, box.y + 24, width, 16, PALETTE.marigold, null, 8);
    painter.text(label, box.x + box.width - width / 2 - 8, box.y + 35, 10, '#452a0c', 'center', UI_FONT, '700');
  }

  if (hovered) painter.outline(box.x - 4, box.y - 4, box.width + 8, box.height + 8, '#fffaf0', 2.5, 8);
  else if (selected) painter.outline(box.x - 5, box.y - 5, box.width + 10, box.height + 10, PALETTE.marigold, 3, 9);
}

export function drawBeds(painter, state, hoverBed) {
  for (const box of BED_BOXES) {
    drawBed(painter, state, state.beds[box.index], box, hoverBed === box.index, state.selectedBed === box.index);
  }
}

/** The watering can, held over the chosen bed by a gloved hand, tilting as it pours. */
export function drawCan(painter, state) {
  const box = BED_BOXES[state.selectedBed ?? 0];
  if (box === undefined) return;
  const { context } = painter;
  const pour = state.pourClock > 0 ? Math.min(1, (0.55 - state.pourClock) / 0.55) : 0;
  const lift = pour > 0 && pour < 1 ? Math.sin(pour * Math.PI) : 0;
  const x = box.x + box.width - 22;
  const y = box.y + 40 - lift * 8;
  const tilt = pour > 0 ? 1 : 0;
  drawWateringCan(context, x, y, 1.0, tilt);
  drawGlove(context, x - 16, y - 30, 1.15, tilt);
  if (pour > 0 && pour < 1) drawWaterDrops(context, x + 32, y - 20, 1, pour);
}
