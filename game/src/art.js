// The garden's drawing hand: every plant, tool and bit of scenery, painted with canvas paths in the
// game's own palette. Nothing here knows the rules — it is given a crop's id and stage and draws it
// — so a bed looks the same whether it was grown by a player or staged for a screenshot.
//
// A crop has five stages: 0 bare soil, 1 seed leaf (two small cotyledons), 2 young leaves, 3 in bud,
// 4 ripe and ready. Each crop's ripe silhouette is its own — a radish's round shoulder, a carrot's
// feathery crest, a sunflower's face turned to the light, a pumpkin's ribbed belly.
import { PALETTE } from './config.js';

/** A rounded rectangle, the shape almost every panel in this game is built from. */
function roundRect(context, x, y, width, height, radius) {
  const r = Math.min(radius, Math.abs(width) / 2, Math.abs(height) / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

/** A leaf: two arcs meeting at a tip, drawn about the origin, pointing up, with `bend` curving it. */
function leaf(context, length, width, bend) {
  context.beginPath();
  context.moveTo(0, 0);
  context.quadraticCurveTo(width, -length * 0.45, bend, -length);
  context.quadraticCurveTo(-width, -length * 0.45, 0, 0);
  context.closePath();
}

/** A stem from the soil up to `height`, with a slight sway. */
function stem(context, height, sway, width) {
  context.beginPath();
  context.lineWidth = width;
  context.strokeStyle = PALETTE.moss;
  context.lineCap = 'round';
  context.moveTo(0, 0);
  context.quadraticCurveTo(sway * 0.4, -height * 0.55, sway, -height);
  context.stroke();
}

function cotyledons(context, size) {
  context.fillStyle = '#8fb765';
  context.save();
  context.rotate(-0.42);
  leaf(context, size * 0.9, size * 0.34, size * 0.35);
  context.fill();
  context.restore();
  context.save();
  context.rotate(0.42);
  leaf(context, size * 0.9, size * 0.34, -size * 0.35);
  context.fill();
  context.restore();
}

function seedling(context, scale, stage) {
  const size = 14 * scale;
  context.strokeStyle = '#7ea155';
  context.lineWidth = 1.6;
  stem(context, size * 1.15, size * 0.12, 1.6);
  if (stage <= 1) {
    context.save();
    context.translate(0, -size * 1.15);
    cotyledons(context, size);
    context.restore();
    return;
  }
  context.save();
  context.translate(0, -size * 1.05);
  context.fillStyle = '#79a052';
  leaf(context, size * 0.95, size * 0.32, size * 0.4);
  context.fill();
  leaf(context, size * 0.8, size * 0.28, -size * 0.34);
  context.fill();
  context.restore();
}

/** Broad brassica leaves fanning out from a short heart: lettuce at stage 2 and 3. */
function lettuceLeaves(context, scale, open) {
  const size = 20 * scale;
  const spread = 1.25 + open * 0.28;
  for (let index = 0; index < 7; index += 1) {
    const angle = -spread / 2 + (index / 6) * spread;
    context.save();
    context.rotate(angle);
    context.fillStyle = index % 2 === 0 ? '#8fc066' : '#79ab55';
    leaf(context, size * (0.72 + (index % 3) * 0.06), size * 0.3, size * 0.16 * (index % 2 ? 1 : -1));
    context.fill();
    context.restore();
  }
  context.fillStyle = '#a8cd7c';
  context.beginPath();
  context.ellipse(0, -size * 0.24, size * 0.3, size * 0.42, 0, 0, Math.PI * 2);
  context.fill();
}

/** A sunflower: tall stem, two broad leaves, and a face of petals turned slightly to the light. */
function sunflower(context, scale, ripe) {
  const size = 24 * scale;
  const head = size * (ripe ? 1.75 : 1.35);
  context.strokeStyle = '#6f9548';
  context.lineWidth = 4;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(0, 0);
  context.quadraticCurveTo(size * 0.16, -head * 0.5, size * 0.1, -head);
  context.stroke();
  context.fillStyle = '#79a052';
  context.save();
  context.translate(size * 0.08, -head * 0.42);
  context.rotate(0.5);
  leaf(context, size * 0.75, size * 0.28, size * 0.3);
  context.fill();
  context.restore();
  context.save();
  context.translate(size * 0.06, -head * 0.62);
  context.rotate(-2.2);
  leaf(context, size * 0.62, size * 0.24, size * 0.26);
  context.fill();
  context.restore();

  context.save();
  context.translate(size * 0.1, -head);
  if (!ripe) {
    // A green bud with a few petals just showing.
    context.fillStyle = '#7fa957';
    context.beginPath();
    context.arc(0, 0, size * 0.34, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#e8b93f';
    for (let index = 0; index < 5; index += 1) {
      const angle = (index / 5) * Math.PI * 2 + 0.3;
      context.beginPath();
      context.ellipse(Math.cos(angle) * size * 0.34, Math.sin(angle) * size * 0.34, size * 0.19, size * 0.1, angle, 0, Math.PI * 2);
      context.fill();
    }
  } else {
    context.fillStyle = '#e9b33c';
    for (let index = 0; index < 14; index += 1) {
      const angle = (index / 14) * Math.PI * 2;
      context.save();
      context.rotate(angle);
      context.beginPath();
      context.ellipse(0, -size * 0.62, size * 0.15, size * 0.33, 0, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
    context.fillStyle = '#7a5a24';
    context.beginPath();
    context.arc(0, 0, size * 0.42, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#9a7332';
    for (let index = 0; index < 9; index += 1) {
      const angle = (index / 9) * Math.PI * 2;
      context.beginPath();
      context.arc(Math.cos(angle) * size * 0.2, Math.sin(angle) * size * 0.2, size * 0.05, 0, Math.PI * 2);
      context.fill();
    }
  }
  context.restore();
}

/** A tomato vine on a short stake, with red fruit once ripe. */
function tomato(context, scale, ripe, stage) {
  const size = 18 * scale;
  context.strokeStyle = '#6d8f4a';
  context.lineWidth = 3;
  context.strokeStyle = '#a08a63';
  context.lineWidth = 2.4;
  context.beginPath();
  context.moveTo(0, 0);
  context.lineTo(0, -size * 2.1);
  context.stroke();
  for (let index = 0; index < 5; index += 1) {
    context.save();
    context.translate(0, -size * (0.4 + index * 0.36));
    context.rotate((index % 2 ? 1 : -1) * 0.9);
    context.fillStyle = index % 2 ? '#71974d' : '#82a75a';
    leaf(context, size * 0.78, size * 0.26, size * 0.1);
    context.fill();
    context.restore();
  }
  const fruit = ripe ? 3 : stage >= 3 ? 2 : 0;
  for (let index = 0; index < fruit; index += 1) {
    const x = (index - 1) * size * 0.46;
    const y = -size * (0.75 + (index % 2) * 0.42);
    context.fillStyle = ripe ? (index === 1 ? '#d1442f' : '#c03a28') : '#93bd62';
    context.beginPath();
    context.arc(x, y, size * 0.33, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = ripe ? 'rgba(255,220,200,0.55)' : 'rgba(255,255,255,0.28)';
    context.beginPath();
    context.arc(x - size * 0.1, y - size * 0.1, size * 0.09, 0, Math.PI * 2);
    context.fill();
  }
}

/** A carrot: feathery crest above ground, and once ripe the orange shoulder pushing out of the soil. */
function carrot(context, scale, ripe) {
  const size = 22 * scale;
  for (let index = 0; index < 9; index += 1) {
    const angle = -1.0 + (index / 8) * 2.0;
    context.save();
    context.rotate(angle);
    context.strokeStyle = index % 2 ? '#6f9750' : '#84a95f';
    context.lineWidth = 2.2;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(0, 0);
    context.quadraticCurveTo(size * 0.1, -size * 0.5, size * 0.22, -size * (0.85 + (index % 3) * 0.12));
    context.stroke();
    // A few leaflets on each frond, so the crest reads as carrot and not as grass.
    for (let leaflet = 0; leaflet < 3; leaflet += 1) {
      const t = 0.4 + leaflet * 0.2;
      context.strokeStyle = '#93b86a';
      context.lineWidth = 1.3;
      context.beginPath();
      context.moveTo(size * 0.22 * t, -size * (0.9 * t));
      context.lineTo(size * 0.22 * t + (leaflet % 2 ? 5 : -5) * scale, -size * (0.9 * t) - 5 * scale);
      context.stroke();
    }
    context.restore();
  }
  if (ripe) {
    context.fillStyle = '#e08a33';
    context.beginPath();
    context.ellipse(0, 1 * scale, size * 0.34, size * 0.22, 0, Math.PI, Math.PI * 2);
    context.fill();
    context.fillStyle = '#f0a245';
    context.beginPath();
    context.ellipse(-size * 0.06, 0, size * 0.22, size * 0.12, 0, Math.PI, Math.PI * 2);
    context.fill();
  }
}

/** A radish: a rosette of round leaves, and once ripe a red shoulder with a white tip above soil. */
function radish(context, scale, ripe) {
  const size = 16 * scale;
  for (let index = 0; index < 6; index += 1) {
    const angle = -1.15 + (index / 5) * 2.3;
    context.save();
    context.rotate(angle);
    context.fillStyle = index % 2 ? '#7fa955' : '#93b96a';
    leaf(context, size * 0.95, size * 0.42, size * 0.2);
    context.fill();
    context.restore();
  }
  if (ripe) {
    context.fillStyle = '#cf3f44';
    context.beginPath();
    context.ellipse(0, 1 * scale, size * 0.46, size * 0.34, 0, Math.PI, Math.PI * 2);
    context.fill();
    context.fillStyle = '#f2f0e4';
    context.beginPath();
    context.ellipse(0, 0.5 * scale, size * 0.16, size * 0.12, 0, Math.PI, Math.PI * 2);
    context.fill();
  }
}

/** A pumpkin: a wide vine with two big leaves, and a ribbed orange belly once ripe. */
function pumpkin(context, scale, ripe) {
  const size = 22 * scale;
  context.strokeStyle = '#6d8f4a';
  context.lineWidth = 2.6;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(-size * 1.1, size * 0.1);
  context.quadraticCurveTo(0, -size * 0.5, size * 1.05, -size * 0.1);
  context.stroke();
  for (const side of [-1, 1]) {
    context.save();
    context.translate(side * size * 0.78, -size * 0.28);
    context.rotate(side * 0.5);
    context.fillStyle = side < 0 ? '#7ba354' : '#8fb865';
    context.beginPath();
    context.ellipse(0, 0, size * 0.5, size * 0.34, 0, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }
  if (!ripe) {
    context.fillStyle = '#8bb35f';
    context.beginPath();
    context.arc(0, -size * 0.1, size * 0.28, 0, Math.PI * 2);
    context.fill();
    return;
  }
  const body = size * 0.62;
  for (let rib = -2; rib <= 2; rib += 1) {
    context.fillStyle = rib % 2 === 0 ? '#d97a2a' : '#c66a21';
    context.beginPath();
    context.ellipse(rib * body * 0.32, -body * 0.4, body * 0.34, body * 0.62, 0, 0, Math.PI * 2);
    context.fill();
  }
  context.strokeStyle = '#6b7a3a';
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(0, -body * 1.0);
  context.lineTo(0, -body * 1.36);
  context.stroke();
}

/** The six crops and what each looks like at each stage. */
const SHAPES = { radish, lettuce: lettuceLeaves, carrot, tomato, sunflower, pumpkin };

function drawCropShape(context, id, scale, stage) {
  const ripe = stage >= 4;
  switch (id) {
    case 'radish':
      radish(context, scale, ripe);
      break;
    case 'lettuce':
      lettuceLeaves(context, scale, ripe ? 0.9 : 0.2 + stage * 0.2);
      break;
    case 'carrot':
      carrot(context, scale, ripe);
      break;
    case 'tomato':
      tomato(context, scale, ripe, stage);
      break;
    case 'sunflower':
      sunflower(context, scale, ripe);
      break;
    case 'pumpkin':
      pumpkin(context, scale, ripe);
      break;
    default:
      break;
  }
}

/**
 * A crop in a bed, standing on the soil at (x, y), `scale` sized to the bed. Stage 0 is bare soil
 * and draws nothing; stage 1 is a seed leaf, 2 young foliage, 3 a bud, 4 the ripe plant.
 */
export function drawCrop(context, id, x, y, scale, stage, sway) {
  if (stage <= 0 || SHAPES[id] === undefined) return;
  context.save();
  context.translate(x, y);
  if (sway) context.rotate(Math.sin(sway) * 0.02);
  if (stage === 1) seedling(context, scale * 1.55, 1);
  else if (stage === 2) {
    if (id === 'sunflower' || id === 'tomato' || id === 'pumpkin' || id === 'carrot') drawCropShape(context, id, scale * 1.05, 2);
    else seedling(context, scale * 1.9, 2);
  } else drawCropShape(context, id, scale * (1.15 + stage * 0.11), stage);
  context.restore();
}

/** The watering can: a body, a spout, a rose and a handle; `tilt` 0 upright, 1 pouring. */
export function drawWateringCan(context, x, y, scale, tilt) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.rotate(-tilt * 0.5);
  context.fillStyle = '#6f9aa8';
  context.strokeStyle = '#4d7381';
  context.lineWidth = 1.5;
  roundRect(context, -16, -22, 32, 26, 5);
  context.fill();
  context.stroke();
  context.fillStyle = '#7fadb9';
  roundRect(context, -12, -18, 12, 18, 3);
  context.fill();
  // Spout out to the right, with the rose at its end.
  context.strokeStyle = '#6f9aa8';
  context.lineWidth = 5;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(14, -12);
  context.lineTo(31, -25);
  context.stroke();
  context.fillStyle = '#5b8695';
  context.beginPath();
  context.ellipse(32, -26, 6, 4, -0.7, 0, Math.PI * 2);
  context.fill();
  // Handle over the top, in the darker band.
  context.strokeStyle = '#4d7381';
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(-11, -22);
  context.quadraticCurveTo(-2, -37, 9, -22);
  context.stroke();
  context.restore();
}

/** A gardener's glove closed round the can's handle, so the can reads as held, not floating. */
export function drawGlove(context, x, y, scale, tilt) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.rotate(-tilt * 0.5);
  // The cuff and the back of the hand, in canvas-and-leather.
  context.fillStyle = '#b98b5e';
  roundRect(context, -15, -12, 22, 15, 5);
  context.fill();
  context.strokeStyle = '#8c6540';
  context.lineWidth = 1.4;
  context.stroke();
  // Thumb over the handle, and two fingers under it.
  context.fillStyle = '#c9a173';
  roundRect(context, 2, -10, 9, 7, 3);
  context.fill();
  roundRect(context, -2, -2, 11, 6, 3);
  context.fill();
  // The sleeve, a rolled green cuff.
  context.fillStyle = '#6f8f4d';
  roundRect(context, -24, -11, 10, 14, 4);
  context.fill();
  context.strokeStyle = '#5b7840';
  context.lineWidth = 1.2;
  context.stroke();
  context.restore();
}

/** Water falling from the rose: a few drops, drawn where the can is tilted. */
export function drawWaterDrops(context, x, y, scale, progress) {
  context.save();
  context.fillStyle = PALETTE.waterLight;
  for (let index = 0; index < 6; index += 1) {
    const spread = (index - 2.5) * 4.2 * scale;
    const fall = ((progress * 1.6 + index * 0.17) % 1) * 26 * scale;
    context.globalAlpha = 0.55 + 0.35 * (1 - fall / (26 * scale));
    context.beginPath();
    context.ellipse(x + spread, y + fall, 1.7 * scale, 3.2 * scale, 0, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

/** A rain cloud and its slanting lines, for the day's weather tile. */
export function drawCloud(context, x, y, scale, rain) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.fillStyle = rain ? '#8c9fb2' : '#c9d3dc';
  context.beginPath();
  context.arc(-9, 0, 9, 0, Math.PI * 2);
  context.arc(2, -5, 11, 0, Math.PI * 2);
  context.arc(12, 1, 8, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = rain ? '#8c9fb2' : '#c9d3dc';
  context.fillRect(-14, 0, 34, 9);
  if (rain) {
    context.strokeStyle = PALETTE.water;
    context.lineWidth = 2;
    context.lineCap = 'round';
    for (let index = 0; index < 4; index += 1) {
      context.beginPath();
      context.moveTo(-10 + index * 7, 14);
      context.lineTo(-13 + index * 7, 22);
      context.stroke();
    }
  }
  context.restore();
}

/** A sun, rayed, for a fair day. */
export function drawSun(context, x, y, scale) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.fillStyle = PALETTE.marigold;
  for (let index = 0; index < 10; index += 1) {
    context.save();
    context.rotate((index / 10) * Math.PI * 2);
    context.beginPath();
    context.moveTo(0, -10);
    context.lineTo(2.6, -18);
    context.lineTo(-2.6, -18);
    context.closePath();
    context.fill();
    context.restore();
  }
  context.beginPath();
  context.arc(0, 0, 9, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = PALETTE.marigoldDeep;
  context.beginPath();
  context.arc(0, 0, 5.4, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

/** A marigold, the garden's namesake, for the sign and the year's end. */
export function drawMarigold(context, x, y, scale) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.strokeStyle = PALETTE.moss;
  context.lineWidth = 2.5;
  context.beginPath();
  context.moveTo(0, 0);
  context.lineTo(0, -22);
  context.stroke();
  context.fillStyle = PALETTE.grassDark;
  for (const side of [-1, 1]) {
    context.save();
    context.translate(0, -12);
    context.rotate(side * 0.7);
    leaf(context, 13, 5, 0);
    context.fill();
    context.restore();
  }
  context.translate(0, -24);
  for (let ring = 0; ring < 2; ring += 1) {
    context.fillStyle = ring === 0 ? '#e8a33d' : '#f2c05c';
    const count = ring === 0 ? 8 : 6;
    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2 + ring * 0.2;
      context.beginPath();
      context.arc(Math.cos(angle) * (ring === 0 ? 9 : 4.5), Math.sin(angle) * (ring === 0 ? 9 : 4.5), ring === 0 ? 6 : 4.4, 0, Math.PI * 2);
      context.fill();
    }
  }
  context.fillStyle = '#b8581f';
  context.beginPath();
  context.arc(0, 0, 3, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

/** The soil of a bed, wet or dry, with a few clods and a furrow so it reads as worked ground. */
export function drawSoil(context, x, y, width, height, moisture, fertility) {
  const wet = Math.min(1, moisture / 100);
  context.fillStyle = mix(PALETTE.soilDry, PALETTE.soilWet, wet);
  roundRect(context, x, y, width, height, 6);
  context.fill();
  context.strokeStyle = 'rgba(60,38,24,0.35)';
  context.lineWidth = 1.5;
  context.stroke();
  // Furrows: three shallow lines across the bed.
  context.strokeStyle = wet > 0.55 ? 'rgba(38,22,12,0.35)' : 'rgba(120,88,58,0.5)';
  context.lineWidth = 1.2;
  for (let row = 1; row <= 3; row += 1) {
    const fy = y + (height * row) / 4;
    context.beginPath();
    context.moveTo(x + 8, fy);
    context.quadraticCurveTo(x + width / 2, fy + 3, x + width - 8, fy);
    context.stroke();
  }
  // A little pale grit on poor soil, a deeper tone on a generous one.
  context.fillStyle = fertility >= 75 ? 'rgba(90,64,40,0.30)' : 'rgba(196,170,136,0.35)';
  for (let index = 0; index < 7; index += 1) {
    const px = x + 12 + ((index * 53) % Math.max(1, width - 24));
    const py = y + 12 + ((index * 31) % Math.max(1, height - 24));
    context.beginPath();
    context.arc(px, py, 1.6, 0, Math.PI * 2);
    context.fill();
  }
}

/** Blend two hex colours, t 0 giving a and t 1 giving b. */
export function mix(a, b, t) {
  const pa = hexToRgb(a);
  const pb = hexToRgb(b);
  const clamped = Math.max(0, Math.min(1, t));
  const r = Math.round(pa[0] + (pb[0] - pa[0]) * clamped);
  const g = Math.round(pa[1] + (pb[1] - pa[1]) * clamped);
  const bl = Math.round(pa[2] + (pb[2] - pa[2]) * clamped);
  return `rgb(${r}, ${g}, ${bl})`;
}

function hexToRgb(hex) {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}
