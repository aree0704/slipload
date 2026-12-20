// Where every HUD element sits on the 1280 x 720 design grid. Edge panels only: the centre
// stays clear for the terrain, the aircraft, the ring and the runway.

export const HUD_WIDTH = 1280;
export const HUD_HEIGHT = 720;

export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 24 },
  mission: { x: 8, y: 30, w: 296, h: 190 },
  decision: { x: 8, y: 226, w: 296, h: 148 },
  load: { x: 8, y: 380, w: 296, h: 170 },
  compass: { x: 430, y: 30, w: 420, h: 44 },
  callout: { x: 470, y: 101, w: 340, h: 24 },
  radio: { x: 400, y: 130, w: 480, h: 34 },
  minimap: { x: 976, y: 30, w: 150, h: 150 },
  conditions: { x: 1132, y: 30, w: 140, h: 150 },
  airframe: { x: 976, y: 186, w: 296, h: 176 },
  systems: { x: 976, y: 368, w: 296, h: 182 },
  speedTape: { x: 316, y: 176, w: 74, h: 330 },
  altitudeTape: { x: 890, y: 176, w: 74, h: 330 },
  gauges: { x: 0, y: 556, w: 1280, h: 146 },
  controls: { x: 0, y: 702, w: 1280, h: 18 },
  missionHud: { x: 400, y: 510, w: 480, h: 40 },
  centre: { x: 396, y: 150, w: 488, h: 356 },
};

// Scale from the design grid to the canvas: the grid is fitted to the width.
export function hudScale(canvasWidth) {
  return canvasWidth / HUD_WIDTH;
}
