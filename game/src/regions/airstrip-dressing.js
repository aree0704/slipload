// Dresses an airstrip with what makes it read as an airfield: hangar, windsock, radio mast,
// edge markers down both sides and a few parked-area cabins.

import { stripPoint } from '../terrain/airstrip-flatten.js';

export function dressAirstrip(builder, strip, rng, options) {
  const opts = options || {};
  const y = strip.elevation;
  const turn = (-strip.heading * Math.PI) / 180;
  const side = opts.side ?? 1;
  const apron = strip.width / 2 + 34;
  const hangarAt = stripPoint(strip, -strip.length * 0.18, side * apron);
  builder.add('hangar', hangarAt.x, y, hangarAt.z, 1, turn + (side > 0 ? -Math.PI / 2 : Math.PI / 2));
  const sockAt = stripPoint(strip, strip.length * 0.3, side * (strip.width / 2 + 16));
  builder.add('windsock', sockAt.x, y, sockAt.z, 1.3, turn);
  const mastAt = stripPoint(strip, -strip.length * 0.34, side * (apron + 18));
  builder.add('radioMast', mastAt.x, y, mastAt.z, 1, turn);
  for (let along = -strip.length / 2; along <= strip.length / 2 + 1; along += 60) {
    for (const s of [-1, 1]) {
      const p = stripPoint(strip, along, s * (strip.width / 2 + 3));
      builder.add('runwayMarker', p.x, y, p.z, 1.2, 0);
    }
  }
  const cabins = opts.cabins ?? 3;
  for (let i = 0; i < cabins; i++) {
    const p = stripPoint(strip, -strip.length * 0.02 + i * 22, side * (apron + 6 + rng.range(0, 10)));
    builder.add(opts.cabinKind || 'cabin', p.x, y, p.z, 1, turn + (rng.chance(0.5) ? 0 : Math.PI / 2));
  }
}

// True within the cleared area around any strip: scatter rules keep trees out of it.
export function nearAnyStrip(strips, x, z, margin) {
  for (const strip of strips) {
    const dx = x - strip.x;
    const dz = z - strip.z;
    if (dx * dx + dz * dz < (strip.length / 2 + margin) * (strip.length / 2 + margin)) {
      const rad = (strip.heading * Math.PI) / 180;
      const across = dx * Math.cos(rad) + dz * Math.sin(rad);
      if (Math.abs(across) < strip.width / 2 + margin) return true;
    }
  }
  return false;
}
