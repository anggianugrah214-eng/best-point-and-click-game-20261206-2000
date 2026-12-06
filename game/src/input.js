// Mouse and keyboard for the lamp room: hovering says what answers back,
// clicking walks Wren there and uses it, Tab cycles the spots, 1 and 2 carry
// the pocket's two objects. The world itself stays in world.js.
import { FIELD, FLOOR_Y } from './config.js';
import { HOTSPOTS, HOTSPOT_IDS, selectItem, useHotspot } from './world.js';
import { playSound, startWaves, toggleMute } from './audio.js';

const SLOT_RECTS = [
  { id: 'oil', x: 110, y: 668, w: 132, h: 44 },
  { id: 'matches', x: 260, y: 668, w: 132, h: 44 },
];

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function createInput(canvas, world, view) {
  let pending = null;
  let pendingStartedAt = 0;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  function hotspotAt(x, y) {
    for (const hs of HOTSPOTS) {
      if (inside(hs, x, y)) return hs;
    }
    return null;
  }

  function slotAt(x, y) {
    for (const slot of SLOT_RECTS) {
      if (inside(slot, x, y)) return slot;
    }
    return null;
  }

  /** Walk to the spot, then use it; the walk answers at once when already close. */
  function walkAndUse(hs) {
    if (world.screen !== 'play') return;
    world.wren.targetX = Math.max(120, Math.min(1160, hs.standX));
    pending = hs.id;
    pendingStartedAt = world.time;
    view.focusId = hs.id;
  }

  function useNow(id) {
    useHotspot(world, id);
    playSound(world.lastSound);
    world.lastSound = null;
  }

  function startGame() {
    world.screen = 'play';
    world.dialogue = { speaker: 'Wren', text: 'The lamp is out, the ferry is coming, and the whole rock smells of rain. Oil first, then the match — that much I remember.' };
    world.dialogueUntil = world.time + 6;
    startWaves();
    playSound('talk');
  }

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toLogical(event);
    view.mouse = { x, y };
    const hs = world.screen === 'play' ? hotspotAt(x, y) : null;
    view.hoverId = hs ? hs.id : null;
    const slot = y > 660 ? slotAt(x, y) : null;
    view.hoverSlot = slot ? slot.id : null;
    canvas.style.cursor = hs || slot ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = toLogical(event);
    if (world.screen === 'title') { startGame(); return; }
    if (world.screen === 'won') return;
    if (world.screen === 'paused') { world.screen = 'play'; return; }
    const slot = slotAt(x, y);
    if (slot) {
      selectItem(world, slot.id);
      playSound(world.lastSound);
      world.lastSound = null;
      return;
    }
    const hs = hotspotAt(x, y);
    if (hs) { walkAndUse(hs); return; }
    if (y > 40 && y < FLOOR_Y + 40) {
      world.wren.targetX = Math.max(120, Math.min(1160, x));
      pending = null;
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      if (world.screen !== 'play') return;
      const idx = HOTSPOT_IDS.indexOf(view.focusId);
      const next = HOTSPOT_IDS[(idx + (event.shiftKey ? HOTSPOT_IDS.length - 1 : 1)) % HOTSPOT_IDS.length];
      view.focusId = next;
      playSound('pick');
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (world.screen === 'title') { startGame(); return; }
      if (world.screen === 'won') return;
      if (world.screen === 'paused') { world.screen = 'play'; return; }
      if (view.focusId) {
        const hs = HOTSPOTS.find((h) => h.id === view.focusId);
        if (hs) walkAndUse(hs);
      }
      return;
    }
    if (event.key === 'Escape') {
      if (world.screen === 'play') world.screen = 'paused';
      else if (world.screen === 'paused') world.screen = 'play';
      view.showHelp = false;
      return;
    }
    if (event.key === 'h' || event.key === 'H') {
      if (world.screen === 'play' || world.screen === 'paused') view.showHelp = !view.showHelp;
      return;
    }
    if (event.key === 'm' || event.key === 'M') { toggleMute(); return; }
    if (event.key === 'r' || event.key === 'R') {
      if (world.screen === 'won') window.dispatchEvent(new CustomEvent('gullrock-restart'));
      return;
    }
    if (event.key === '1' || event.key === '2') {
      if (world.screen !== 'play') return;
      selectItem(world, event.key === '1' ? 'oil' : 'matches');
      playSound(world.lastSound);
      world.lastSound = null;
    }
  });

  /** Each frame: when Wren arrives, use what she walked to. */
  function update() {
    if (!pending || world.screen !== 'play') return;
    const arrived = !world.wren.walking;
    const timedOut = world.time - pendingStartedAt > 1.4;
    if (arrived || timedOut) {
      const id = pending;
      pending = null;
      useNow(id);
    }
  }

  return { update };
}
