// The action row beneath the beds and the newest line of the garden's log beside it. Each button is
// one hand's work: Plant, Water, Pick, Compost, Refill can, End day — the same actions the letters
// do, so the game is playable with the mouse alone. A button greys out when the day has no energy
// for it or the action cannot answer, and the log line says what just happened in the garden's voice.
import { CAN_MAX, PALETTE, UI_FONT } from './config.js';
import { ACTION_BUTTONS, LOG_BOX } from './layout.js';

function actionEnabled(state, action) {
  if (state.phase !== 'play') return false;
  if (action === 'end') return true;
  if (state.energy <= 0) return false;
  if (action === 'refill') return state.can < CAN_MAX;
  return true;
}

export function drawActions(painter, state, hoverAction) {
  for (const button of ACTION_BUTTONS) {
    const hovered = button.action === hoverAction;
    const enabled = actionEnabled(state, button.action);
    const fill = !enabled ? 'rgba(210,196,172,0.6)' : hovered ? PALETTE.marigold : '#f7eedb';
    painter.card(button.x, button.y, button.width, button.height, fill, PALETTE.cardEdge, 10);
    painter.text(button.label, button.x + 15, button.y + 21, 13.5, enabled ? PALETTE.ink : 'rgba(80,60,40,0.4)', 'left', UI_FONT, '700');
    painter.text(button.hint, button.x + 15, button.y + 37, 9, enabled ? PALETTE.inkSoft : 'rgba(80,60,40,0.3)', 'left');
    const keyW = button.key.length > 1 ? 42 : 20;
    painter.card(button.x + button.width - keyW - 9, button.y + 13, keyW, 20, 'rgba(60,44,34,0.10)', null, 5);
    painter.text(button.key, button.x + button.width - 9 - keyW / 2, button.y + 27, 10, PALETTE.inkSoft, 'center', UI_FONT, '700');
  }
}

/** The last thing that happened, in one line, cut to the box it sits in. */
export function drawLog(painter, state) {
  if (state.log.length === 0) return;
  const entry = state.log[state.log.length - 1];
  const tone = entry.tone === 'bad' ? PALETTE.warning : entry.tone === 'good' ? '#4d6b39' : PALETTE.inkSoft;
  painter.card(LOG_BOX.x, LOG_BOX.y, LOG_BOX.width, LOG_BOX.height, '#f7eedb', PALETTE.cardEdge, 10);
  const room = LOG_BOX.width - 24;
  let line = entry.text;
  if (painter.measure(line, 11, UI_FONT, '600') > room) {
    while (line.length > 8 && painter.measure(`${line}…`, 11, UI_FONT, '600') > room) line = line.slice(0, -1);
    line = `${line}…`;
  }
  painter.text(line, LOG_BOX.x + 12, LOG_BOX.y + 27, 11, tone, 'left', UI_FONT, '600');
}