// Marrow Downs height generator: broad rolling downs, a slow river winding through the low
// ground with water meadows, a chalk ridge in the north-west for the wind turbines, and level
// ground around the grass strip.

import { fbm } from '../../core/noise.js';
import { smoothstep } from '../../core/math-utils.js';

const SEED = 9101;
export const FARM_WATER = 20;
export const RIDGE = { x: -1800, z: -2200 };

// East-west position of the river at a north-south position.
export function farmRiverX(z) {
  return 900 + 380 * Math.sin(z / 1500 + 0.8) + 120 * Math.sin(z / 430);
}

export function farmHeight(x, z) {
  const rd = Math.abs(x - farmRiverX(z));
  let h = FARM_WATER + 4 + fbm(x / 1600, z / 1600, 3, SEED) * 60 + fbm(x / 520, z / 520, 2, SEED + 1) * 14;
  // The river: a channel in a wide flat flood plain.
  h -= (1 - smoothstep(0, 260, rd)) * (h - FARM_WATER - 3);
  h -= (1 - smoothstep(18, 40, rd)) * 6;
  // The chalk ridge.
  const kd = Math.hypot((x - RIDGE.x) / 1300, (z - RIDGE.z) / 500);
  h += (1 - smoothstep(0.2, 1.2, kd)) * 70;
  return h;
}
