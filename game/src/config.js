// Every tuning number, colour and layout rect in one place. The scene is a
// fixed 1280x720 logical stage; the renderer scales it to the window, so no
// rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

// The floor line the keeper walks on, and the walkable span of the room.
export const FLOOR_Y = 566;
export const WALK_MIN_X = 120;
export const WALK_MAX_X = 1160;

// Fixed step for the world simulation (60 updates a second).
export const STEP = 1 / 60;

// Where the keeper stands when the game opens, and how fast she walks.
export const WREN = {
  startX: 300,
  speed: 260,
  height: 148,
  width: 54,
};

// How long a dialogue line stays up before the scene's own line returns.
export const DIALOGUE_SECONDS = 6;

// The ferry's story beats: 0 far out at sea, 1 close to the rocks, 2 safe.
export const FERRY = { far: 0, near: 1, safe: 2 };

// Dusk palette for the lamp room: warm lamplight against a blue evening sea.
export const PALETTE = {
  wall: '#3a2f28',
  wallDark: '#2c231d',
  floor: '#4a3423',
  floorDark: '#3a281a',
  floorLine: '#5d4229',
  rug: '#7a2e2e',
  rugEdge: '#c98f4e',
  brass: '#c9922e',
  brassDark: '#8a6414',
  glass: '#dfe9ee',
  skyTop: '#1d2b4a',
  skyMid: '#3d5a7a',
  skyLow: '#c97e4a',
  sea: '#22405e',
  seaDark: '#16293f',
  moon: '#f4e9c8',
  ink: '#f3ead8',
  inkDim: '#c9b896',
  parchment: '#efe3c2',
  parchmentDark: '#d9c69a',
  panel: '#241a12',
  panelEdge: '#6b5326',
  accent: '#f2b544',
  danger: '#e5534b',
  ok: '#7fc97f',
  cat: '#d98a3d',
  catDark: '#a8651f',
  coat: '#2e4a6b',
  coatDark: '#223750',
  scarf: '#b03a2e',
  skin: '#f0c8a0',
  hair: '#4a2f1d',
};

export const FONT = '"Georgia", "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fastest) finish is kept between visits (this browser only). */
export const BEST_KEY = 'gull-rock.best-seconds';
