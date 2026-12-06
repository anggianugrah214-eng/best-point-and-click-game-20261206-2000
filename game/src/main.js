// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The game moves between four screens: title,
// play, paused and won.
//
// ?shot=cover|cat|light|win stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createWorld, resetWorld, stepWorld } from './world.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
const view = { hoverId: null, hoverSlot: null, focusId: null, showHelp: false, mouse: { x: 0, y: 0 } };
const input = createInput(canvas, world, view);
// For play-testing and debugging only: the live world, readable from the console.
window.__world = world;

window.addEventListener('gullrock-restart', () => {
  resetWorld(world);
  view.focusId = null;
  view.showHelp = false;
});

window.addEventListener('resize', () => renderer.fit());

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
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

let announcedWon = false;

if (shot) {
  const staged = stageShot(shot, world);
  view.focusId = staged.focusId;
  renderer.render(world, view);
  renderer.render(world, view);
  window.__shotReady = true;
} else {
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    const delta = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    accumulator += delta;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      if (world.screen === 'play' || world.screen === 'won') stepWorld(world, STEP);
      else if (world.screen === 'title') world.time += STEP;
      input.update();
    }
    if (world.screen === 'won' && !announcedWon) {
      announcedWon = true;
      const seconds = Math.round(world.elapsed);
      const best = readBest();
      if (best === 0 || seconds < best) saveBest(seconds);
      status.textContent = `The light is back. You relit the lamp in ${seconds} seconds.`;
    }
    renderer.render(world, view);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
