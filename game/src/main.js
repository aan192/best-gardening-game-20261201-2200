// Boot and the one loop. The garden is stepped at a fixed 1/60 s — the clock only sways the plants
// and fades the pour — every rule is decided by an action, never by a frame; the pointer and the
// keys are turned into garden actions, and the renderer paints the state. Four screens: title, play,
// the night's summary, and the year's end.
//
// ?seed=N fixes the year's weather. ?shot=title|spring|summer|autumn|summary|winter|end (with
// &seed=N) stages that scene, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, CROP_BY_ID, CROPS, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './garden.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_SUMMARY, SCREEN_TITLE } from './render.js';
import { actionAt, bedAt, buyAt, onBarrel, seedCardAt } from './layout.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

world.state.best = readBest();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best year then lasts this visit only.
  }
}

function announce(message) {
  status.textContent = message;
}

// ---- the interface: selection, hover and the actions a click or key asks for ----

const ui = { hoverBed: -1, hoverAction: null, screen: SCREEN_TITLE };

function setScreen(screen) {
  ui.screen = screen;
}

function selectBed(index) {
  if (index < 0) return;
  world.state.selectedBed = index;
  announce(`Bed ${index + 1} chosen.`);
}

function runAction(action) {
  const state = world.state;
  if (ui.screen === SCREEN_TITLE) {
    if (action === 'end' || action === 'confirm') {
      startYear(false);
    }
    return;
  }
  if (ui.screen === SCREEN_SUMMARY) {
    if (action === 'end' || action === 'confirm') {
      world.beginDay();
      setScreen(SCREEN_PLAY);
      announce(`Day ${state.day + 1}. The beds are yours.`);
    }
    return;
  }
  if (ui.screen === SCREEN_OVER) {
    if (action === 'end' || action === 'confirm') {
      startYear(true);
    }
    return;
  }

  const bed = state.selectedBed;
  if (bed === undefined) return;
  if (action === 'plant') {
    const result = world.plant(bed);
    if (!result.ok) announce(result.why);
    else announce(`Sowed ${CROP_BY_ID[state.selected].name} in bed ${bed + 1}.`);
    state.pourClock = 0;
  } else if (action === 'water') {
    const result = world.water(bed);
    if (!result.ok) announce(result.why);
    else {
      state.pourClock = 0.55;
      announce(`Watered bed ${bed + 1}. ${state.can} pours left in the can.`);
    }
  } else if (action === 'pick') {
    const result = world.harvest(bed);
    if (result.ok) announce(`Picked ${result.yield} into the crate — ${world.crateValue()}c at the cart.`);
    else announce(result.why);
  } else if (action === 'compost') {
    const result = world.compost(bed);
    if (!result.ok) announce(result.why);
    else announce(`Compost worked into bed ${bed + 1}. Its soil is richer.`);
  } else if (action === 'refill') {
    const result = world.refill();
    if (!result.ok) announce(result.why);
  } else if (action === 'end') {
    endDay();
  } else if (action === 'next') {
    selectBed((bed + 1) % state.beds.length);
  } else if (action === 'prev') {
    selectBed((bed + state.beds.length - 1) % state.beds.length);
  } else if (action === 'pause') {
    announce('The garden waits.');
  }
}

function endDay() {
  const state = world.state;
  if (state.phase !== 'play') return;
  const result = world.endDay();
  if (result.ok && state.phase === SCREEN_OVER) {
    const score = world.score();
    if (score > state.best) {
      state.best = score;
      saveBest(score);
    }
    setScreen(SCREEN_OVER);
    announce(`The year closes at ${score} coins.`);
    return;
  }
  if (result.ok) {
    setScreen(SCREEN_SUMMARY);
    announce(`Night falls. The cart paid ${state.summary.revenue} coins.`);
  }
}

function onSeedKey(index) {
  const id = CROPS[index]?.id;
  if (id === undefined) return;
  if (ui.screen !== SCREEN_PLAY) return;
  world.selectSeed(id);
  announce(`${CROPS[index].name} chosen to sow.`);
}

function onPointerMove(point) {
  ui.hoverBed = bedAt(point);
  ui.hoverAction = actionAt(point);
}

function onPointerDown(point) {
  const state = world.state;
  if (ui.screen === SCREEN_TITLE) {
    startYear(false);
    return;
  }
  if (ui.screen === SCREEN_SUMMARY) {
    world.beginDay();
    setScreen(SCREEN_PLAY);
    announce(`Day ${state.day + 1}.`);
    return;
  }
  if (ui.screen === SCREEN_OVER) {
    startYear(true);
    return;
  }

  const buy = buyAt(point);
  if (buy >= 0) {
    const id = CROPS[buy].id;
    const result = world.buySeed(id);
    if (!result.ok) announce(result.why);
    world.selectSeed(id);
    return;
  }
  const seedIndex = seedCardAt(point);
  if (seedIndex >= 0) {
    world.selectSeed(CROPS[seedIndex].id);
    announce(`${CROPS[seedIndex].name} chosen to sow.`);
    return;
  }
  if (onBarrel(point)) {
    const result = world.refill();
    if (!result.ok) announce(result.why);
    return;
  }
  const action = actionAt(point);
  if (action !== null) {
    runAction(action);
    return;
  }
  const bed = bedAt(point);
  if (bed >= 0) {
    state.selectedBed = bed;
    // A click on a ripe bed picks it, on a dry bed waters it: the quickest way to play with a mouse.
    if (state.beds[bed].crop !== null && world.cropStage(state.beds[bed].crop) >= 4) {
      const result = world.harvest(bed);
      if (result.ok) announce(`Picked ${result.yield} into the crate — ${world.crateValue()}c at the cart.`);
      else announce(result.why);
    } else if (state.beds[bed].moisture < 60 && state.can > 0) {
      const result = world.water(bed);
      if (!result.ok) announce(result.why);
      else state.pourClock = 0.55;
    } else {
      announce(`Bed ${bed + 1} chosen.`);
    }
  }
}

function startYear(reset) {
  const state = world.state;
  if (reset) world.reset();
  state.selectedBed = 0;
  setScreen(SCREEN_PLAY);
  announce(`Day ${state.day + 1}. Plant with E, water with R, pick with F, end the day with Space.`);
}

function runShot(name) {
  const scene = stageShot(name, world);
  setScreen(scene.screen);
  world.state.pourClock = 0.2;
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.ui);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(canvas, {
    onAction: runAction,
    onSeedKey,
    onPointerMove,
    onPointerDown,
  });
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    const elapsed = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += elapsed;
    while (accumulator >= STEP) {
      world.state.clock += STEP;
      if (world.state.pourClock > 0) world.state.pourClock = Math.max(0, world.state.pourClock - STEP);
      accumulator -= STEP;
    }
    renderer.draw(world.state, ui.screen, ui);
  }

  announce('Marigold Row. Click, or press Space, to open the gate.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
