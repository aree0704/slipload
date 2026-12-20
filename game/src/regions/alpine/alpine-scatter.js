// Hollin Valley scatter: spruce and pine forest up the walls to the tree line, junipers and
// boulders on the scree, cows and hay bales on the meadow, the village of Velden by the lake with
// its huts and boathouse jetty, fences along the floor road, and the strips' dressing.

import { alpineValleyX, ALPINE_WATER, LAKE } from './alpine-heights.js';
import { scatterField, scatterCluster, scatterRow } from '../../scatter/scatter-placement.js';
import { dressAirstrip, nearAnyStrip } from '../airstrip-dressing.js';
import { CORE_HALF } from '../../terrain/terrain-grid.js';

const HUT_TINTS = [0xffffff, 0xffe8d0, 0xf0d8c0, 0xffd8c8];

export function populateAlpine(builder, grid, rng, region) {
  const strips = region.airstrips;
  const w = ALPINE_WATER;
  scatterField(builder, grid, rng, 'spruce', 26000, (x, z, h, flat, r) => {
    const above = h - w;
    if (above < 30 || above > 650 || flat < 0.7 || nearAnyStrip(strips, x, z, 60)) return 0;
    return r.range(1.1, 2.2);
  }, { tints: [0xffffff, 0xd8ecd0, 0xc8e0c0] });
  scatterField(builder, grid, rng, 'pine', 9000, (x, z, h, flat, r) => {
    const above = h - w;
    if (above < 8 || above > 420 || flat < 0.8 || nearAnyStrip(strips, x, z, 60)) return 0;
    return r.range(1.0, 1.8);
  });
  // The valley floor itself: bushes, lone spruces and copses placed along the floor line.
  for (let i = 0; i < 9000; i++) {
    const z = rng.range(-CORE_HALF + 60, CORE_HALF - 60);
    const x = alpineValleyX(z) + rng.range(-420, 420);
    const h = grid.heightAt(x, z);
    if (h < w + 1.5 || h > w + 70 || grid.flatnessAt(x, z) < 0.9 || nearAnyStrip(strips, x, z, 60)) continue;
    const copse = Math.sin(x / 70 + 1.1) * Math.cos(z / 85) > 0.45;
    builder.add(copse ? (rng.chance(0.7) ? 'spruce' : 'pine') : 'hedge', x, h - 0.2, z, rng.range(0.8, copse ? 1.8 : 1.4), rng.range(0, 6.28), rng.pick([0xffffff, 0xe0f0c8, 0xd0e8b8]));
  }
  // Copses, lone pines and bushes dotted over the meadow floor.
  scatterField(builder, grid, rng, 'hedge', 9000, (x, z, h, flat, r) => {
    if (h < w + 2 || h > w + 60 || flat < 0.93 || nearAnyStrip(strips, x, z, 50)) return 0;
    return r.range(0.8, 1.6);
  }, { tints: [0xffffff, 0xe0f0c8, 0xd0e8b8] });
  scatterField(builder, grid, rng, 'spruce', 5000, (x, z, h, flat, r) => {
    if (h < w + 2 || h > w + 40 || flat < 0.93 || nearAnyStrip(strips, x, z, 70) || Math.sin(x / 90) * Math.cos(z / 110) < 0.35) return 0;
    return r.range(0.9, 1.7);
  });
  scatterField(builder, grid, rng, 'juniper', 4000, (x, z, h, flat, r) => {
    const above = h - w;
    if (above < 500 || above > 800 || flat < 0.6) return 0;
    return r.range(0.9, 1.6);
  });
  scatterField(builder, grid, rng, 'greyBoulder', 5000, (x, z, h, flat, r) => {
    if (h < w + 2 || flat > 0.86) return 0;
    return r.range(2, 6);
  });
  scatterField(builder, grid, rng, 'cow', 500, (x, z, h, flat, r) => {
    if (h < w + 3 || h > w + 40 || flat < 0.97 || nearAnyStrip(strips, x, z, 60)) return 0;
    return r.range(0.9, 1.1);
  });
  scatterField(builder, grid, rng, 'hayBale', 600, (x, z, h, flat, r) => {
    if (h < w + 3 || h > w + 30 || flat < 0.97 || nearAnyStrip(strips, x, z, 50)) return 0;
    return r.range(0.9, 1.2);
  });

  // Velden: huts on the lake's south-west shore, a boathouse jetty, more huts up the meadow.
  const vx = alpineValleyX(LAKE.z - 450) + LAKE.x - 360;
  const vz = LAKE.z - 450;
  scatterCluster(builder, grid, rng, 'alpineHut', vx, vz, 220, 46, { minHeight: w + 2.5, minFlat: 0.9, tints: HUT_TINTS, avoid: (x, z) => nearAnyStrip(strips, x, z, 50) });
  scatterCluster(builder, grid, rng, 'cabin', vx - 120, vz - 380, 160, 14, { minHeight: w + 3, minFlat: 0.9, tints: HUT_TINTS, avoid: (x, z) => nearAnyStrip(strips, x, z, 50) });
  for (let i = 0; i < 3; i++) builder.add('jetty', vx + 210 + i * 26, w, vz + 160 + i * 14, 1, Math.PI / 3);
  for (let i = 0; i < 8; i++) {
    const a = rng.range(0, Math.PI * 2);
    const x = alpineValleyX(LAKE.z) + LAKE.x + Math.cos(a) * rng.range(80, 380);
    const z = LAKE.z + Math.sin(a) * rng.range(60, 260);
    if (grid.heightAt(x, z) > w - 1.5) continue;
    builder.add('sailBoat', x, w, z, 1.1, rng.range(0, 6.28));
  }
  // A fenced road along the valley floor.
  for (let z = -CORE_HALF + 400; z < CORE_HALF - 400; z += 300) {
    const x0 = alpineValleyX(z) - 150;
    const x1 = alpineValleyX(z + 300) - 150;
    scatterRow(builder, grid, 'fence', x0, z, x1, z + 300, 9, 1, 0xffffff, rng);
  }
  builder.add('radioMast', alpineValleyX(-600) + 900, grid.heightAt(alpineValleyX(-600) + 900, -600), -600, 1.4, 0);
  for (const strip of strips) dressAirstrip(builder, strip, rng, { side: strip.dressSide ?? 1, cabins: 2, cabinKind: 'alpineHut' });
}
