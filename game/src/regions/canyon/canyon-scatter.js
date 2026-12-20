// Emberfall Canyon scatter: pines and cottonwoods along the river banks, juniper and sage on the
// benches and plateau, boulders under the walls, hoodoo spires on the benches, the airfields.

import { canyonRiverX, canyonRiverHalfWidth, canyonRiverDistance } from './canyon-heights.js';
import { scatterField } from '../../scatter/scatter-placement.js';
import { dressAirstrip, nearAnyStrip } from '../airstrip-dressing.js';
import { CORE_HALF } from '../../terrain/terrain-grid.js';
import { fbm } from '../../core/noise.js';

const PINE_TINTS = [0xffffff, 0xe6f2d8, 0xd6e8c8, 0xf4ffe0];
const COTTON_TINTS = [0xffffff, 0xfff0b8, 0xf0ffc0];

function alongRiver(builder, grid, rng, kind, count, nearOffset, farOffset, scaleLow, scaleHigh, tints, strips) {
  for (let i = 0; i < count; i++) {
    const z = rng.range(-CORE_HALF + 20, CORE_HALF - 20);
    const side = rng.chance(0.5) ? 1 : -1;
    const x = canyonRiverX(z) + side * (canyonRiverHalfWidth(z) + rng.range(nearOffset, farOffset));
    const h = grid.heightAt(x, z);
    if (h < 2.2 || h > 40 || grid.flatnessAt(x, z) < 0.88) continue;
    if (nearAnyStrip(strips, x, z, 30)) continue;
    builder.add(kind, x, h - 0.2, z, rng.range(scaleLow, scaleHigh), rng.range(0, 6.28), rng.pick(tints), rng.range(0.85, 1.25));
  }
}

export function populateCanyon(builder, grid, rng, region) {
  const strips = region.airstrips;
  alongRiver(builder, grid, rng, 'pine', 5200, 16, 190, 0.9, 1.7, PINE_TINTS, strips);
  alongRiver(builder, grid, rng, 'cottonwood', 1100, 6, 60, 0.9, 1.5, COTTON_TINTS, strips);
  alongRiver(builder, grid, rng, 'boulder', 500, 150, 240, 1.0, 3.2, [0xffffff, 0xffe6d0], strips);
  alongRiver(builder, grid, rng, 'sage', 600, 20, 180, 0.8, 1.4, [0xffffff, 0xe8f0c8], strips);

  scatterField(builder, grid, rng, 'juniper', 16000, (x, z, h, flat, r) => {
    if (h < 60 || flat < 0.93 || nearAnyStrip(strips, x, z, 40)) return 0;
    if (fbm(x / 300, z / 300, 2, 811) < 0.42) return 0;
    return r.range(0.9, 1.9);
  }, { tints: PINE_TINTS });
  scatterField(builder, grid, rng, 'sage', 14000, (x, z, h, flat, r) => {
    if (h < 40 || flat < 0.9 || nearAnyStrip(strips, x, z, 25)) return 0;
    return r.range(0.8, 1.6);
  }, { tints: [0xffffff, 0xf2eccb, 0xe0e6b8] });
  scatterField(builder, grid, rng, 'boulder', 9000, (x, z, h, flat, r) => {
    if (h < 20 || flat > 0.9 || flat < 0.6) return 0;
    return r.range(1.2, 4.5);
  }, { tints: [0xffffff, 0xffe0c8, 0xf0c8b0] });
  scatterField(builder, grid, rng, 'spire', 2600, (x, z, h, flat, r) => {
    const d = canyonRiverDistance(x, z);
    if (d < 320 || d > 560 || flat < 0.9 || nearAnyStrip(strips, x, z, 120)) return 0;
    return r.chance(0.12) ? r.range(1.0, 2.2) : 0;
  }, { tints: [0xffffff, 0xffe8d8], stretch: [0.8, 1.6] });

  for (const strip of strips) dressAirstrip(builder, strip, rng, { side: strip.dressSide ?? 1, cabins: 4 });
}
