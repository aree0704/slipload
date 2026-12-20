// Emberfall Canyon height generator: a meandering river cut through two tiers of red-rock walls,
// sandbars in the stream, benches between the tiers and a rolling plateau with mesas above.

import { fbm, ridged } from '../../core/noise.js';
import { smoothstep } from '../../core/math-utils.js';

const SEED = 7301;

// East-west position of the river centreline at a given north-south position.
export function canyonRiverX(z) {
  return 520 * Math.sin(z / 1400 + 0.3) + 240 * Math.sin(z / 610 + 1.3) + 80 * Math.sin(z / 270 + 0.4);
}

// The flying line down the canyon: the river centreline averaged over 700 m, so it cuts the
// tight meanders but stays between the lower walls.
export function canyonFlyingLineX(z) {
  let sum = 0;
  for (let k = -3; k <= 3; k++) sum += canyonRiverX(z + k * 115);
  return sum / 7;
}

export function canyonRiverHalfWidth(z) {
  return 38 + 14 * Math.sin(z / 330);
}

// Distance from the river centreline, measured east-west.
export function canyonRiverDistance(x, z) {
  return Math.abs(x - canyonRiverX(z));
}

export function canyonHeight(x, z) {
  const d0 = canyonRiverDistance(x, z);
  const half = canyonRiverHalfWidth(z);
  const wiggle = (fbm(x / 380, z / 380, 3, SEED) - 0.5) * 240;
  const alcove = (fbm(x / 140, z / 140, 2, SEED + 9) - 0.5) * 70;
  const d = Math.max(0, d0 + (wiggle + alcove) * smoothstep(90, 330, d0));

  let h = -7 + 10.5 * smoothstep(half * 0.55, half + 22, d0);
  const bar = fbm(x / 70, z / 160, 2, SEED + 21);
  h += Math.max(0, bar - 0.6) * 26 * (1 - smoothstep(half, half + 30, d0));
  h += 12 * smoothstep(half + 10, 200, d);
  h += 118 * smoothstep(195, 300, d);
  h += 22 * smoothstep(300, 540, d);
  h += 128 * smoothstep(540, 680, d);
  const far = smoothstep(640, 1300, d);
  h += far * (fbm(x / 900, z / 900, 4, SEED + 33) * 70 + ridged(x / 1500, z / 1500, 3, SEED + 41) * 120 - 30);
  h += (fbm(x / 45, z / 45, 2, SEED + 55) - 0.5) * 10 * smoothstep(150, 320, d);
  return h;
}

// Compass heading of the river (flowing north) at a position: strips and courses line up with it.
export function canyonRiverHeading(z) {
  const dx = canyonRiverX(z - 120) - canyonRiverX(z + 120);
  let deg = (Math.atan2(dx, 240) * 180) / Math.PI;
  if (deg < 0) deg += 360;
  return deg;
}
