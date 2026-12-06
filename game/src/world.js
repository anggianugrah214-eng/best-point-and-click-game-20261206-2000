// The game's state and rules, with no drawing and no browser in it: a
// hotspot is used, an inventory item is carried, the puzzle moves one step.
// render.js paints this state; input.js calls into it; shots.js drives it.
import { FERRY, FLOOR_Y, STEP, WALK_MAX_X, WALK_MIN_X, WREN } from './config.js';
import { STORY } from './story.js';

/** The two things the inventory can ever hold, in the order they sit there. */
export const ITEM_OIL = 'oil';
export const ITEM_MATCHES = 'matches';

/** Hotspot ids, in the order Tab cycles them. */
export const HOTSPOT_IDS = ['lamp', 'oilcan', 'drawer', 'miso', 'logbook', 'window'];

/**
 * Where each hotspot lives on the 1280x720 stage, and where Wren stands to
 * use it. The lamp is the goal; the oil can and the drawer hold the two
 * inventory objects; Miso remembers; the logbook and the window tell the story.
 */
export const HOTSPOTS = [
  { id: 'lamp', label: 'The great lamp', x: 830, y: 150, w: 220, h: 330, standX: 880, standY: FLOOR_Y },
  { id: 'oilcan', label: 'Oil can', x: 128, y: 300, w: 110, h: 110, standX: 210, standY: FLOOR_Y },
  { id: 'drawer', label: 'The drawer', x: 116, y: 452, w: 130, h: 120, standX: 210, standY: FLOOR_Y },
  { id: 'miso', label: 'Miso the cat', x: 540, y: 520, w: 130, h: 70, standX: 700, standY: FLOOR_Y },
  { id: 'logbook', label: 'The logbook', x: 1080, y: 470, w: 120, h: 60, standX: 1120, standY: FLOOR_Y },
  { id: 'window', label: 'The round window', x: 470, y: 90, w: 260, h: 260, standX: 600, standY: FLOOR_Y },
];

/** A fresh world: the lamp dark, the ferry far out, Miso asleep on the rug. */
export function createWorld() {
  return {
    screen: 'title',
    time: 0,
    elapsed: 0,
    wren: { x: WREN.startX, targetX: WREN.startX, walking: false, facing: 1, bob: 0 },
    inventory: [],
    selected: null,
    flags: {
      oilTaken: false,
      matchesTaken: false,
      lampOiled: false,
      lampLit: false,
      pettedCat: false,
      catHintGiven: false,
      logbookRead: false,
      won: false,
    },
    ferry: FERRY.far,
    dialogue: { ...STORY.intro },
    dialogueUntil: 0,
    beamAngle: -0.5,
    winAt: 0,
    moves: 0,
    /** Hotspot labels drawn without hovering (the cover shot stages this). */
    showLabels: false,
    /** The last action, for the input layer to answer with a sound. */
    lastSound: null,
  };
}

/** The dialogue line the bar shows right now. */
export function currentDialogue(world) {
  return world.dialogue;
}

function say(world, line) {
  world.dialogue = { ...line };
  world.dialogueUntil = world.time + 6;
}

function takeItem(world, id) {
  if (!world.inventory.includes(id)) world.inventory.push(id);
}

export function hasItem(world, id) {
  return world.inventory.includes(id);
}

export function selectItem(world, id) {
  if (id !== null && !hasItem(world, id)) return false;
  world.selected = world.selected === id ? null : id;
  world.lastSound = 'pick';
  return true;
}

/** What the lamp, the drawer and the rest look like right now. */
export function hotspotState(world, id) {
  if (id === 'oilcan') return world.flags.oilTaken ? 'gone' : 'take';
  if (id === 'drawer') return world.flags.matchesTaken ? 'empty' : 'take';
  if (id === 'lamp') return world.flags.lampLit ? 'lit' : world.flags.lampOiled ? 'oiled' : 'dark';
  if (id === 'miso') return world.flags.pettedCat ? 'friend' : 'shy';
  return 'look';
}

/**
 * Use a hotspot with whatever is carried (or nothing). Every branch answers
 * at once with a line, a state change, or both — nothing ever waits silently.
 */
export function useHotspot(world, id) {
  const f = world.flags;
  world.moves += 1;
  const item = world.selected;
  world.selected = null;

  if (id === 'oilcan') {
    if (f.oilTaken) { say(world, STORY.oilCanGone); world.lastSound = 'talk'; return; }
    f.oilTaken = true;
    takeItem(world, ITEM_OIL);
    say(world, STORY.oilCanTake);
    world.lastSound = 'take';
    return;
  }

  if (id === 'drawer') {
    if (f.matchesTaken) { say(world, STORY.drawerEmpty); world.lastSound = 'talk'; return; }
    f.matchesTaken = true;
    takeItem(world, ITEM_MATCHES);
    say(world, STORY.drawerTake);
    world.lastSound = 'take';
    return;
  }

  if (id === 'logbook') {
    if (item === ITEM_OIL) { say(world, STORY.wrongOilOnBook); world.lastSound = 'talk'; return; }
    if (item === ITEM_MATCHES) { say(world, STORY.wrongMatchOnBook); world.lastSound = 'talk'; return; }
    say(world, f.logbookRead ? STORY.logbookAgain : STORY.logbookFirst);
    f.logbookRead = true;
    world.lastSound = 'talk';
    return;
  }

  if (id === 'window') {
    if (item === ITEM_OIL) { say(world, STORY.wrongOilOnWindow); world.lastSound = 'talk'; return; }
    if (item === ITEM_MATCHES) { say(world, STORY.wrongMatchOnWindow); world.lastSound = 'talk'; return; }
    say(world, f.lampLit ? STORY.windowSafe : world.ferry === FERRY.near ? STORY.windowNear : STORY.windowFar);
    world.lastSound = 'talk';
    return;
  }

  if (id === 'miso') {
    if (item === ITEM_OIL) { say(world, STORY.catOilJoke); world.lastSound = 'talk'; return; }
    if (item === ITEM_MATCHES) { say(world, STORY.wrongMatchOnCat); world.lastSound = 'talk'; return; }
    if (f.lampLit) { say(world, STORY.catLit); world.lastSound = 'purr'; return; }
    if (!f.lampOiled && hasItem(world, ITEM_MATCHES) && !f.catHintGiven) {
      f.catHintGiven = true;
      say(world, STORY.catHint);
      world.lastSound = 'purr';
      return;
    }
    const firstPet = !f.pettedCat;
    f.pettedCat = true;
    say(world, firstPet ? STORY.catFirst : STORY.catPetted);
    world.lastSound = 'purr';
    return;
  }

  if (id === 'lamp') {
    if (f.lampLit) { say(world, STORY.lampBurning); world.lastSound = 'talk'; return; }
    if (item === ITEM_OIL) {
      if (f.lampOiled) { say(world, STORY.lampAlreadyOiled); world.lastSound = 'talk'; return; }
      f.lampOiled = true;
      world.inventory = world.inventory.filter((i) => i !== ITEM_OIL);
      world.ferry = FERRY.near;
      say(world, STORY.lampOiled);
      world.lastSound = 'oil';
      return;
    }
    if (item === ITEM_MATCHES) {
      if (!f.lampOiled) {
        say(world, STORY.lampDryMatch);
        world.lastSound = 'match';
        return;
      }
      f.lampLit = true;
      f.won = true;
      world.inventory = world.inventory.filter((i) => i !== ITEM_MATCHES);
      world.ferry = FERRY.safe;
      world.winAt = world.time;
      say(world, STORY.lampLit);
      world.lastSound = 'ignite';
      return;
    }
    say(world, f.lampOiled ? STORY.lampAlreadyOiled : STORY.lampDark);
    world.lastSound = 'talk';
    return;
  }
}

/** Walk Wren toward her target; returns true while she is still walking. */
export function stepWalk(world, dt) {
  const w = world.wren;
  const dx = w.targetX - w.x;
  if (Math.abs(dx) < 4) {
    w.x = w.targetX;
    w.walking = false;
    return false;
  }
  w.facing = dx > 0 ? 1 : -1;
  w.walking = true;
  w.x += Math.sign(dx) * Math.min(Math.abs(dx), WREN.speed * dt);
  w.bob += dt * 11;
  return true;
}

/** Advance the world one fixed step: the walk, the beam, the ferry's drift. */
export function stepWorld(world, dt = STEP) {
  world.time += dt;
  if (world.screen === 'play' || world.screen === 'won') world.elapsed += dt;
  stepWalk(world, dt);
  if (world.flags.lampLit) world.beamAngle += dt * 0.55;
  if (world.screen === 'play' && world.time > world.dialogueUntil && world.dialogue !== STORY.idle) {
    world.dialogue = { ...STORY.idle };
  }
  if (world.flags.won && world.screen === 'play' && world.time - world.winAt > 1.6) {
    world.screen = 'won';
  }
}

/** Start a fresh evening: everything back to the title's first line. */
export function resetWorld(world) {
  const fresh = createWorld();
  fresh.screen = 'play';
  Object.assign(world, fresh);
}
