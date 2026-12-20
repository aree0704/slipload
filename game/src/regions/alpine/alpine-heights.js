// Hollin Valley height generator: a glacial U-shaped valley running north-south with a flat
// meadow floor, a blue lake held in a bowl on the floor, forested walls rising steeply to rock
// and snowy ridges, and a high shelf on the west wall for the mountain strip.

import { fbm, ridged } from '../../core/noise.js';
import { smoothstep } from '../../core/math-utils.js';

const SEED = 7303;
export const ALPINE_WATER = 400;
export const LAKE = { x: 0, z: 900, rx: 620, rz: 420 };
export const SHELF = { x: -900, z: -1900 };

// East-west centre of the valley floor at a north-south position.
export function alpineValleyX(z) {
  return 260 * Math.sin(z / 2300 + 0.4) + 90 * Math.sin(z / 800 + 1.3);
}

// Height of the valley floor: it climbs gently to the south, level around the lake.
export function alpineFloor(z) {
  return ALPINE_WATER + 6 + Math.max(0, -z - 400) * 0.03;
}

export function alpineHeight(x, z) {
  const cx = alpineValleyX(z);
  const d = Math.abs(x - cx);
  const floor = alpineFloor(z);
  // U-shaped walls: flat floor, steepening sides, ridges with peaks.
  const wall = smoothstep(170, 1250, d);
  const ridge = 0.65 + 0.55 * ridged(x / 1300, z / 1300, 4, SEED);
  let h = floor + wall * wall * 1150 * ridge + wall * fbm(x / 420, z / 420, 3, SEED + 2) * 160;
  h += (fbm(x / 140, z / 140, 2, SEED + 5) - 0.5) * 9 * (1 - wall) + Math.max(0, fbm(x / 260, z / 260, 3, SEED + 8) - 0.55) * 30 * (1 - wall);
  // The lake: a smooth bowl in the floor below the water line.
  const ld = Math.hypot((x - LAKE.x - cx) / LAKE.rx, (z - LAKE.z) / LAKE.rz);
  if (ld < 1.25) h -= (1 - smoothstep(0.55, 1.2, ld)) * 32;
  // The shelf: a bench cut into the west wall for the mountain strip.
  const sd = Math.hypot((x - SHELF.x) / 420, (z - SHELF.z) / 520);
  const shelfHeight = ALPINE_WATER + 260;
  if (sd < 1.6) h += (shelfHeight - h) * (1 - smoothstep(0.7, 1.6, sd));
  return h;
}
