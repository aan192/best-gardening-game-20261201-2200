// Drawing only, and mostly assembly: the pen (painter.js), the bands (topbar.js, calendar.js,
// beds.js, panel.js, actions.js) and the three card screens (screens.js) each own their own pixels;
// this file owns the canvas, the scale from the 1280x720 field to the window, and the order the parts
// are painted in. It never touches the rules: it is handed a state and paints what is there.
import { PALETTE } from './config.js';
import { createPainter } from './painter.js';
import { drawTopBar } from './topbar.js';
import { drawCalendar } from './calendar.js';
import { drawBeds, drawCan, drawLawn } from './beds.js';
import { drawPanel } from './panel.js';
import { drawActions, drawLog } from './actions.js';
import { drawSummary, drawTitle, drawYearEnd } from './screens.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_SUMMARY = 'summary';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const painter = createPainter(context);
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / 1280, height / 720);
    view.x = (width - 1280 * view.scale) / 2;
    view.y = (height - 720 * view.scale) / 2;
  }

  /** The garden bands, in the order they lie on the field: lawn, top bar, calendar, beds, can. */
  function paintField(state, ui) {
    drawLawn(painter, state);
    drawTopBar(painter, state);
    drawCalendar(painter, state);
    drawBeds(painter, state, ui.hoverBed);
    drawCan(painter, state);
    drawPanel(painter, state);
    drawActions(painter, state, ui.hoverAction);
    drawLog(painter, state);
  }

  /** Paint one frame of whichever screen the game is on, with the pointer's hover state. */
  function draw(state, screen, ui) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    context.textBaseline = 'alphabetic';

    paintField(state, ui);
    if (screen === SCREEN_TITLE) drawTitle(painter, state);
    else if (screen === SCREEN_SUMMARY) drawSummary(painter, state);
    else if (screen === SCREEN_OVER) drawYearEnd(painter, state);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, resize };
}
