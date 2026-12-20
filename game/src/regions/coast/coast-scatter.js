// Corallin Coast scatter: palms along the beach, broadleaf jungle on the hills, a harbour town of
// white houses with boats and a jetty, the lighthouse on the headland, sea stacks off its cliffs,
// buoys marking the channel and the airfield.

import { coastShoreX, HEADLAND, HARBOUR } from './coast-heights.js';
import { scatterField, scatterCluster } from '../../scatter/scatter-placement.js';
import { dressAirstrip, nearAnyStrip } from '../airstrip-dressing.js';
import { CORE_HALF } from '../../terrain/terrain-grid.js';

const HOUSE_TINTS = [0xffffff, 0xfff1d6, 0xe6f4ff, 0xffe4e0, 0xfff8c8];

export function populateCoast(builder, grid, rng, region) {
  const strips = region.airstrips;
  const water = region.waterLevel;
  // Palms in a band behind the beach.
  for (let i = 0; i < 2600; i++) {
    const z = rng.range(-CORE_HALF + 30, CORE_HALF - 30);
    const x = coastShoreX(z) - rng.range(15, 170);
    const h = grid.heightAt(x, z);
    if (h < water + 1.6 || h > 30 || grid.flatnessAt(x, z) < 0.9 || nearAnyStrip(strips, x, z, 40)) continue;
    builder.add('palm', x, h - 0.2, z, rng.range(0.9, 1.4), rng.range(0, 6.28), rng.pick([0xffffff, 0xf0ffd8, 0xe8ffd0]), rng.range(0.85, 1.25));
  }
  scatterField(builder, grid, rng, 'broadleaf', 15000, (x, z, h, flat, r) => {
    if (h < 14 || flat < 0.82 || nearAnyStrip(strips, x, z, 40)) return 0;
    return r.range(1.0, 2.1);
  }, { tints: [0xffffff, 0xd8f0c0, 0xc8e8b0, 0xe8ffd0] });
  scatterField(builder, grid, rng, 'hedge', 5000, (x, z, h, flat, r) => {
    if (h < 5 || h > 40 || flat < 0.9 || nearAnyStrip(strips, x, z, 30)) return 0;
    return r.range(0.8, 1.5);
  });
  scatterField(builder, grid, rng, 'greyBoulder', 2500, (x, z, h, flat, r) => {
    if (h < water - 2 || flat > 0.9) return 0;
    return r.range(1.5, 4);
  });

  // Harbour town on the bay's western shore.
  const townX = HARBOUR.x - 330;
  scatterCluster(builder, grid, rng, 'townHouse', townX, HARBOUR.z, 190, 70, { minHeight: water + 2.5, minFlat: 0.9, tints: HOUSE_TINTS, alignTurn: 0, avoid: (x, z) => nearAnyStrip(strips, x, z, 40) });
  for (let i = 0; i < 4; i++) builder.add('jetty', HARBOUR.x - 210 + i * 26, water, HARBOUR.z - 60 + i * 40, 1, Math.PI / 2);
  for (let i = 0; i < 14; i++) {
    const a = rng.range(0, Math.PI * 2);
    const r = rng.range(60, 300);
    const x = HARBOUR.x + Math.cos(a) * r;
    const z = HARBOUR.z + Math.sin(a) * r;
    if (grid.heightAt(x, z) > water - 1.5) continue;
    builder.add(rng.chance(0.55) ? 'fishingBoat' : 'sailBoat', x, water, z, 1.3, rng.range(0, 6.28));
  }
  for (let i = 0; i < 30; i++) {
    const z = rng.range(-CORE_HALF + 200, CORE_HALF - 200);
    const x = coastShoreX(z) + rng.range(500, 2200);
    builder.add(rng.chance(0.5) ? 'sailBoat' : 'fishingBoat', x, water, z, 1.3, rng.range(0, 6.28));
  }
  for (let i = 0; i < 18; i++) builder.add('buoy', HARBOUR.x + 120 + i * 60, water, HARBOUR.z - 160 + (i % 2) * 120, 1.6, 0);

  // Lighthouse on the headland's seaward tip and sea stacks off it.
  const lx = HEADLAND.x + 560;
  builder.add('lighthouse', lx, grid.heightAt(lx, HEADLAND.z) - 0.5, HEADLAND.z, 1.6, Math.PI);
  for (let i = 0; i < 9; i++) {
    const x = HEADLAND.x + 760 + rng.range(-60, 260);
    const z = HEADLAND.z + rng.range(-420, 420);
    builder.add('seaStack', x, Math.min(grid.heightAt(x, z), water - 2), z, rng.range(0.8, 1.6), rng.range(0, 6.28), 0xffffff, rng.range(0.8, 1.5));
  }
  for (const strip of strips) if (!strip.water) dressAirstrip(builder, strip, rng, { side: strip.dressSide ?? 1, cabins: 3, cabinKind: 'townHouse' });
}
