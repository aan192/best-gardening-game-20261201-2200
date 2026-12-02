// The pen the interface modules share: one canvas context, a font cache, and the four drawing verbs
// everything else is written in — a line of text, its measured width, a rounded card, and the card's
// own outline. Keeping them here means the top bar, the beds and the panel all size their text the
// same way, so a label that fits in one file's box fits in another's.
import { UI_FONT } from './config.js';

export function createPainter(context) {
  const fonts = new Map();

  function fontOf(size, family, weight) {
    const key = `${size}|${family}|${weight ?? ''}`;
    if (!fonts.has(key)) fonts.set(key, `${weight ? `${weight} ` : ''}${size}px ${family}`);
    return fonts.get(key);
  }

  /** One line of text, aligned left, center or right about x, on a baseline at y. */
  function text(value, x, y, size, color, align, family, weight) {
    context.font = fontOf(size, family ?? UI_FONT, weight);
    context.fillStyle = color;
    context.textAlign = align ?? 'left';
    context.fillText(value, x, y);
  }

  /** How wide a string is in a given font: used to fit labels into fixed boxes. */
  function measure(value, size, family, weight) {
    context.font = fontOf(size, family ?? UI_FONT, weight);
    return context.measureText(value).width;
  }

  /** A filled card, with an optional 1.5px edge: the shape nearly every panel here is made of. */
  function card(x, y, width, height, fill, edge, radius) {
    const r = radius ?? 10;
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + width, y, x + width, y + height, r);
    context.arcTo(x + width, y + height, x, y + height, r);
    context.arcTo(x, y + height, x, y, r);
    context.arcTo(x, y, x + width, y, r);
    context.closePath();
    context.fillStyle = fill;
    context.fill();
    if (edge) {
      context.strokeStyle = edge;
      context.lineWidth = 1.5;
      context.stroke();
    }
  }

  /** Just the outline of a box, for hover and selection rings. */
  function outline(x, y, width, height, color, lineWidth, radius) {
    const r = radius ?? 8;
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + width, y, x + width, y + height, r);
    context.arcTo(x + width, y + height, x, y + height, r);
    context.arcTo(x, y + height, x, y, r);
    context.arcTo(x, y, x + width, y, r);
    context.closePath();
    context.strokeStyle = color;
    context.lineWidth = lineWidth ?? 2;
    context.stroke();
  }

  return { text, measure, card, outline, context };
}
