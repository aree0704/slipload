// Where every HUD element sits. Elements are designed on a 1280 x 720 grid and the grid is scaled
// by min(width / 1280, height / 720), so it never shrinks below 1280 x 720 design units. Each
// element is anchored to an edge: left, right, centre or full width, and top or bottom. Extra
// width or height becomes empty space between the edge panels and the centre, never overlap.
// Edge panels only: the centre stays clear for the terrain, the aircraft, the ring and the runway.

export const HUD_WIDTH = 1280;
export const HUD_HEIGHT = 720;

// [x, y, w, h, horizontal anchor, vertical anchor] on the design grid.
const BASE = {
  topBar: [0, 0, 1280, 24, 'full', 'top'],
  mission: [8, 30, 240, 190, 'left', 'top'],
  decision: [8, 226, 240, 148, 'left', 'top'],
  load: [8, 380, 240, 170, 'left', 'bottom'],
  compass: [430, 30, 420, 44, 'centre', 'top'],
  callout: [470, 101, 340, 24, 'centre', 'top'],
  radio: [400, 130, 480, 34, 'centre', 'top'],
  minimap: [1032, 30, 120, 120, 'right', 'top'],
  conditions: [1158, 30, 114, 120, 'right', 'top'],
  airframe: [1032, 156, 240, 184, 'right', 'top'],
  systems: [1032, 348, 240, 188, 'right', 'bottom'],
  speedTape: [258, 176, 74, 330, 'centre', 'bottom'],
  altitudeTape: [948, 176, 74, 330, 'centre', 'bottom'],
  gauges: [0, 578, 1280, 124, 'full', 'bottom'],
  controls: [0, 702, 1280, 18, 'full', 'bottom'],
  missionHud: [400, 532, 480, 40, 'centre', 'bottom'],
  centre: [396, 150, 488, 356, 'centre', 'top'],
  // Cockpit view: the panel fills the bottom, the tapes sit beside the windshield, and the load
  // diagram takes the decision card's place on the left.
  cockpitPanel: [8, 448, 1264, 254, 'full-inset', 'bottom'],
  cockpitSpeedTape: [258, 176, 74, 250, 'centre', 'top'],
  cockpitAltitudeTape: [948, 176, 74, 250, 'centre', 'top'],
  cockpitLoad: [8, 228, 240, 170, 'left', 'top'],
};

// The panels a layout check compares for overlap, per camera.
export const CHASE_PANELS = ['topBar', 'mission', 'decision', 'load', 'compass', 'callout', 'radio', 'minimap', 'conditions', 'airframe', 'systems', 'speedTape', 'altitudeTape', 'gauges', 'controls', 'missionHud'];
export const COCKPIT_PANELS = ['topBar', 'mission', 'cockpitLoad', 'compass', 'callout', 'radio', 'minimap', 'conditions', 'airframe', 'cockpitSpeedTape', 'cockpitAltitudeTape', 'cockpitPanel', 'controls'];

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
export function panelRects(cssWidth, cssHeight, cockpit) {
  const before = [GRID.fittedWidth, GRID.fittedHeight];
  const scale = hudScale(cssWidth, cssHeight);
  fitLayout(cssWidth, cssHeight);
  const out = {};
  for (const key of cockpit ? COCKPIT_PANELS : CHASE_PANELS) {
    const r = LAYOUT[key];
    out[key] = { x: r.x * scale, y: r.y * scale, w: r.w * scale, h: r.h * scale };
  }
  fitLayout(before[0], before[1]);
  return out;
}

fitLayout(HUD_WIDTH, HUD_HEIGHT);
