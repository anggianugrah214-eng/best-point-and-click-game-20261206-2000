// The screenshot scenes behind ?shot=cover|cat|light|win. Each one plays the
// real rules forward from a fresh world, through the same useHotspot calls a
// player's clicks make, so every frame is what a short game really looks
// like and the same seed always gives the same frame.
import { STEP } from './config.js';
import { resetWorld, selectItem, stepWorld, useHotspot } from './world.js';

/** Walk the clock forward so the beam, the waves and the cat can settle. */
function settle(world, seconds) {
  for (let i = 0; i < seconds / STEP; i += 1) stepWorld(world, STEP);
}

/** Stand Wren somewhere without her walking back: position and target together. */
function placeWren(world, x, facing) {
  world.wren.x = x;
  world.wren.targetX = x;
  world.wren.facing = facing;
  world.wren.walking = false;
}

/** Take the oil can, then the matches, through the real hotspot rules. */
function gatherBoth(world) {
  placeWren(world, 210, 1);
  useHotspot(world, 'oilcan');
  useHotspot(world, 'drawer');
}

/** Point the lit lamp's beam at the round window, across the sea. */
function beamAtWindow(world) {
  world.beamAngle = 3.3;
}

/**
 * Set `world` to the named scene and return the view hints to draw over it:
 * which hotspot the keyboard focus rests on, and whether to label the three
 * spots the cover shows. Any other name stages the cover.
 */
export function stageShot(name, world) {
  resetWorld(world);
  world.screen = 'play';
  world.showLabels = false;

  if (name === 'cat') {
    // Miso first, before the matches are found: she greets a stranger, and
    // the pocket holds only the oil can so far.
    placeWren(world, 210, 1);
    useHotspot(world, 'oilcan');
    placeWren(world, 700, -1);
    useHotspot(world, 'miso');
    settle(world, 2.5);
    return { focusId: 'miso' };
  }

  if (name === 'light') {
    gatherBoth(world);
    selectItem(world, 'oil');
    useHotspot(world, 'lamp');
    selectItem(world, 'matches');
    placeWren(world, 880, 1);
    useHotspot(world, 'lamp');
    settle(world, 0.7);
    beamAtWindow(world);
    return { focusId: 'lamp' };
  }

  if (name === 'win') {
    gatherBoth(world);
    selectItem(world, 'oil');
    useHotspot(world, 'lamp');
    selectItem(world, 'matches');
    placeWren(world, 700, 1);
    useHotspot(world, 'lamp');
    useHotspot(world, 'miso');
    settle(world, 3.5);
    beamAtWindow(world);
    return { focusId: null };
  }

  // Cover: both objects in the pocket, the matches carried, Wren at the
  // dark lamp and the ferry far out — the whole game at a glance.
  gatherBoth(world);
  placeWren(world, 880, 1);
  useHotspot(world, 'lamp');
  selectItem(world, 'matches');
  world.showLabels = true;
  settle(world, 2.5);
  return { focusId: 'lamp' };
}
