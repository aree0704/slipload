// Where every HUD element sits. Elements are designed on a 1280 x 720 grid and the grid is scaled
// by min(width / 1280, height / 720), so it never shrinks below 1280 x 720 design units. Each
// element is anchored to an edge: left, right, centre or full width, and top or bottom. Extra
// width or height becomes empty space between the edge panels and the centre, never overlap.
// Edge panels only: the centre stays clear for the terrain, the aircraft, the ring and the runway.

export const HUD_WIDTH = 1280;
export const HUD_HEIGHT = 720;

// [x, y, w, h, horizontal anchor, vertical anchor] on the design grid.
const BASE = {
  topBar: [0, 0, 1280, 44, 'full', 'top'],
  mission: [8, 50, 240, 170, 'left', 'top'],
  decision: [8, 50, 410, 137, 'left', 'top'],
  pendingMission: [8, 194, 240, 174, 'left', 'top'],
  decisionLog: [8, 226, 240, 148, 'left', 'top'],
  load: [8, 380, 240, 170, 'left', 'bottom'],
  compass: [430, 50, 420, 34, 'centre', 'top'],
  callout: [430, 111, 420, 24, 'centre', 'top'],
  radio: [430, 140, 420, 34, 'centre', 'top'],
  minimap: [1032, 50, 120, 120, 'right', 'top'],
  conditions: [1158, 50, 114, 120, 'right', 'top'],
  airframe: [1032, 176, 240, 164, 'right', 'top'],
  systems: [1032, 348, 240, 188, 'right', 'bottom'],
  speedTape: [258, 240, 74, 266, 'centre', 'bottom'],
  altitudeTape: [948, 240, 74, 266, 'centre', 'bottom'],
  gauges: [0, 578, 1280, 124, 'full', 'bottom'],
  controls: [0, 702, 1280, 18, 'full', 'bottom'],
  cargo: [364, 472, 278, 55, 'centre', 'bottom'],
  missionHud: [400, 532, 480, 40, 'centre', 'bottom'],
  centre: [396, 150, 488, 356, 'centre', 'top'],
  // Cockpit view: the panel fills the bottom, the tapes sit beside the windshield, and the load
  // diagram takes the decision card's place on the left.
  cockpitPanel: [8, 448, 1264, 254, 'full-inset', 'bottom'],
  cockpitSpeedTape: [258, 176, 74, 250, 'centre', 'top'],
  cockpitAltitudeTape: [948, 176, 74, 250, 'centre', 'top'],
  pendingCockpitSpeed: [258, 240, 74, 186, 'centre', 'top'],
  cockpitLoad: [8, 228, 240, 170, 'left', 'top'],
};

// The panels a layout check compares for overlap, per camera.
const COMMON = ['topBar', 'compass', 'callout', 'radio', 'minimap', 'conditions', 'airframe', 'controls'];
const CHASE = ['load', 'systems', 'speedTape', 'altitudeTape', 'gauges', 'cargo', 'missionHud'];
const COCKPIT = ['cockpitAltitudeTape', 'cockpitPanel'];

// The live layout, rewritten in place by fitLayout (only on resize).
export const LAYOUT = {};
for (const key of Object.keys(BASE)) LAYOUT[key] = { x: 0, y: 0, w: 0, h: 0 };
export const GRID = { width: HUD_WIDTH, height: HUD_HEIGHT, scale: 1 };

export function hudScale(cssWidth, cssHeight) {
  return Math.min(cssWidth / HUD_WIDTH, cssHeight / HUD_HEIGHT);
}

// Fits the layout to a canvas of the given size (any unit: CSS or backing pixels).
export function fitLayout(width, height) {
  const scale = hudScale(width, height);
  const gw = width / scale;
  const gh = height / scale;
  const extraW = gw - HUD_WIDTH;
  const extraH = gh - HUD_HEIGHT;
  GRID.width = gw;
  GRID.height = gh;
  GRID.scale = scale;
  GRID.fittedWidth = width;
  GRID.fittedHeight = height;
  for (const key of Object.keys(BASE)) {
    const [x, y, w, h, across, down] = BASE[key];
    const r = LAYOUT[key];
    r.w = w;
    r.h = h;
    r.y = down === 'bottom' ? y + extraH : y;
    if (across === 'left') r.x = x;
    else if (across === 'right') r.x = x + extraW;
    else if (across === 'centre') r.x = x + extraW / 2;
    else {
      r.x = x;
      r.w = w + extraW;
    }
  }
  return GRID;
}

// Rectangles in screen pixels for a window of cssWidth x cssHeight (for the layout check).
export function panelRects(cssWidth, cssHeight, cockpit, pending = true) {
  const before = [GRID.fittedWidth, GRID.fittedHeight];
  const scale = hudScale(cssWidth, cssHeight);
  fitLayout(cssWidth, cssHeight);
  const out = {};
  const keys = COMMON.concat(cockpit ? COCKPIT : CHASE);
  if (pending) keys.push('decision', 'pendingMission');
  else keys.push('mission', cockpit ? 'cockpitLoad' : 'decisionLog');
  if (cockpit) keys.push(pending ? 'pendingCockpitSpeed' : 'cockpitSpeedTape');
  for (const key of keys) {
    const r = LAYOUT[key];
    // Include the large numbers above the tapes and the heading box below the compass.
    const tape = key.endsWith('Tape') || key === 'pendingCockpitSpeed';
    const above = tape ? 46 : 0;
    const below = tape ? 18 : key === 'compass' ? 23 : 0;
    const alt = key === 'altitudeTape' || key === 'cockpitAltitudeTape';
    const left = tape ? (alt ? 76 : 4) : 0;
    const right = tape ? (alt ? 8 : 30) : 0;
    out[key] = {
      x: (r.x - left) * scale, y: (r.y - above) * scale,
      w: (r.w + left + right) * scale, h: (r.h + above + below) * scale,
    };
  }
  fitLayout(before[0], before[1]);
  return out;
}

fitLayout(HUD_WIDTH, HUD_HEIGHT);
