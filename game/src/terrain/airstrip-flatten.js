// Levels the height grid under each airstrip and blends the edges back into the land.

import { smoothstep } from '../core/math-utils.js';
import { stripCoordinates } from '../flight/landing-score.js';

const BLEND = 110;

// 1 on the strip pad, falling to 0 over the blend distance around it.
export function stripWeight(strip, x, z) {
  const c = stripCoordinates(strip, x, z);
  const overAlong = Math.abs(c.along) - (strip.length / 2 + 40);
  const overAcross = Math.abs(c.across) - (strip.width / 2 + 14);
  const outside = Math.max(overAlong, overAcross);
  return 1 - smoothstep(0, BLEND, outside);
}

export function flattenAirstrips(grid, strips) {
  const { axis, heights, points } = grid;
  for (const strip of strips) {
    if (strip.water) continue;
    const reach = strip.length / 2 + BLEND + 80;
    for (let j = 0; j < points; j++) {
      const z = axis[j];
      if (Math.abs(z - strip.z) > reach) continue;
      for (let i = 0; i < points; i++) {
        const x = axis[i];
        if (Math.abs(x - strip.x) > reach) continue;
        const w = stripWeight(strip, x, z);
        if (w <= 0) continue;
        const k = j * points + i;
        heights[k] = heights[k] + (strip.elevation - heights[k]) * w;
      }
    }
  }
}

// The strip whose pad contains the point, or null.
export function stripAt(strips, x, z) {
  for (const strip of strips) {
    const c = stripCoordinates(strip, x, z);
    if (Math.abs(c.along) <= strip.length / 2 + 6 && Math.abs(c.across) <= strip.width / 2 + 3) return strip;
  }
  return null;
}

export function nearestStrip(strips, x, z) {
  let best = null;
  let bestDist = Infinity;
  for (const strip of strips) {
    const d = Math.hypot(strip.x - x, strip.z - z);
    if (d < bestDist) {
      bestDist = d;
      best = strip;
    }
  }
  return best;
}

// Threshold point of a strip for an approach flown on its heading, `back` metres before the centre.
export function stripPoint(strip, along, across) {
  const rad = (strip.heading * Math.PI) / 180;
  const ax = Math.sin(rad);
  const az = -Math.cos(rad);
  return { x: strip.x + ax * along - az * (across || 0), z: strip.z + az * along + ax * (across || 0) };
}
