// Keyboard and pointer, in the garden's terms. A click selects a bed, the letter on a seed card picks
// that seed, and the row of buttons at the bottom (Plant, Water, Pick, Compost, End day) does the
// work on the selected bed — so the whole game is playable with the mouse alone, and every button
// also has a key. Held keys never repeat an action: one press is one action, taken once.

export const ACTION = {
  PLANT: 'plant',
  WATER: 'water',
  PICK: 'pick',
  COMPOST: 'compost',
  END_DAY: 'end',
  REFILL: 'refill',
  NEXT_BED: 'next',
  PREV_BED: 'prev',
  PAUSE: 'pause',
  CONFIRM: 'confirm',
};

const KEY_ACTIONS = {
  KeyE: ACTION.PLANT,
  Digit1: ACTION.PLANT,
  KeyR: ACTION.WATER,
  Digit2: ACTION.WATER,
  KeyF: ACTION.PICK,
  Digit3: ACTION.PICK,
  KeyC: ACTION.COMPOST,
  Digit4: ACTION.COMPOST,
  KeyQ: ACTION.REFILL,
  Digit5: ACTION.REFILL,
  Space: ACTION.END_DAY,
  Enter: ACTION.END_DAY,
  KeyN: ACTION.NEXT_BED,
  ArrowRight: ACTION.NEXT_BED,
  KeyB: ACTION.PREV_BED,
  ArrowLeft: ACTION.PREV_BED,
  KeyP: ACTION.PAUSE,
  Escape: ACTION.PAUSE,
};

/** Keys that pick a seed, in the panel's order: the tin's six cards. */
const SEED_KEYS = { KeyZ: 0, KeyX: 1, KeyA: 2, KeyS: 3, KeyD: 4, KeyW: 5 };

export function createInput(canvas, hooks) {
  /** Where the last pointer press landed, in the field's own 1280x720 coordinates. */
  let pointer = { x: 0, y: 0 };
  let hasPointer = false;

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / 1280, rect.height / 720);
    const offsetX = (rect.width - 1280 * scale) / 2;
    const offsetY = (rect.height - 720 * scale) / 2;
    return {
      x: (event.clientX - rect.left - offsetX) / scale,
      y: (event.clientY - rect.top - offsetY) / scale,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const seedIndex = SEED_KEYS[event.code];
    if (seedIndex !== undefined) {
      hooks.onSeedKey(seedIndex);
      event.preventDefault();
      return;
    }
    const action = KEY_ACTIONS[event.code];
    if (action === undefined) return;
    hooks.onAction(action);
    event.preventDefault();
  });

  canvas.addEventListener('pointermove', (event) => {
    pointer = toField(event);
    hasPointer = true;
    hooks.onPointerMove(pointer);
  });

  canvas.addEventListener('pointerdown', (event) => {
    pointer = toField(event);
    hasPointer = true;
    canvas.setPointerCapture?.(event.pointerId);
    hooks.onPointerDown(pointer);
  });

  canvas.addEventListener('pointerleave', () => {
    hasPointer = false;
    hooks.onPointerMove({ x: -1, y: -1 });
  });

  return {
    /** Where the pointer is, or null when it has left the canvas. */
    pointer() {
      return hasPointer ? pointer : null;
    },
  };
}
