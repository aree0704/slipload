// Marrow Downs scatter: hedgerows with trees along the field boundaries, farmsteads (barn, silo,
// house) at field corners, hay bales and cows in the pasture, willows on the river, wind turbines
// on the chalk ridge, a fenced lane and the grass strip's dressing.

import { FIELD_W, FIELD_D, fromField, fieldAt } from './farm-fields.js';
import { farmRiverX, FARM_WATER, RIDGE } from './farmland-heights.js';
import { scatterField, scatterRow } from '../../scatter/scatter-placement.js';
import { dressAirstrip, nearAnyStrip } from '../airstrip-dressing.js';
import { hash2 } from '../../core/random.js';

const SPAN = 17;

export function populateFarmland(builder, grid, rng, region) {
  const strips = region.airstrips;
  // Hedgerows on about half the field edges, with a tree now and then.
  for (let iu = -SPAN; iu <= SPAN; iu++) {
    for (let iv = -SPAN * 1.3; iv <= SPAN * 1.3; iv++) {
      const a = fromField(iu * FIELD_W, iv * FIELD_D);
      if (Math.abs(a.x) > 3900 || Math.abs(a.z) > 3900) continue;
      if (hash2(iu, Math.floor(iv), 31) > 0.45) {
        const b = fromField((iu + 1) * FIELD_W, iv * FIELD_D);
        if (!nearAnyStrip(strips, (a.x + b.x) / 2, (a.z + b.z) / 2, 120)) scatterRow(builder, grid, 'hedge', a.x, a.z, b.x, b.z, 7, 1.1, 0xffffff, rng);
      }
      if (hash2(iu, Math.floor(iv), 47) > 0.5) {
        const c = fromField(iu * FIELD_W, (iv + 1) * FIELD_D);
        if (!nearAnyStrip(strips, (a.x + c.x) / 2, (a.z + c.z) / 2, 120)) scatterRow(builder, grid, 'hedge', a.x, a.z, c.x, c.z, 7, 1.1, 0xffffff, rng);
      }
      if (hash2(iu, Math.floor(iv), 59) > 0.82 && !nearAnyStrip(strips, a.x, a.z, 120)) {
        builder.add('broadleaf', a.x, grid.heightAt(a.x, a.z) - 0.2, a.z, rng.range(1.2, 2), rng.range(0, 6.28));
      }
      // A farmstead at some corners.
      if (hash2(iu, Math.floor(iv), 71) > 0.93 && !nearAnyStrip(strips, a.x, a.z, 160)) {
        const h = grid.heightAt(a.x, a.z);
        if (h > FARM_WATER + 2) {
          builder.add('barn', a.x + 14, grid.heightAt(a.x + 14, a.z + 10) - 0.1, a.z + 10, 1.1, 0.24, 0xffffff);
          builder.add('silo', a.x + 32, grid.heightAt(a.x + 32, a.z + 4) - 0.1, a.z + 4, 1.1, 0, 0xffffff);
          builder.add('townHouse', a.x - 6, grid.heightAt(a.x - 6, a.z + 26) - 0.1, a.z + 26, 1, 0.24, 0xfff4e0);
        }
      }
    }
  }
  scatterField(builder, grid, rng, 'hayBale', 2600, (x, z, h, flat, r) => {
    const f = fieldAt(x, z);
    if (f.crop.name !== 'WHEAT' && f.crop.name !== 'BARLEY') return 0;
    if (f.edge < 12 || h < FARM_WATER + 2 || nearAnyStrip(strips, x, z, 60)) return 0;
    return r.range(0.9, 1.2);
  });
  scatterField(builder, grid, rng, 'cow', 1800, (x, z, h, flat, r) => {
    const f = fieldAt(x, z);
    if (f.crop.name !== 'PASTURE' || f.edge < 10 || nearAnyStrip(strips, x, z, 60)) return 0;
    return r.range(0.9, 1.1);
  });
  // Willows and poplars along the river.
  for (let i = 0; i < 1400; i++) {
    const z = rng.range(-4000, 4000);
    const x = farmRiverX(z) + rng.range(-70, 70) * (rng.chance(0.5) ? 1 : -1);
    const h = grid.heightAt(x, z);
    if (h < FARM_WATER + 0.8 || nearAnyStrip(strips, x, z, 60)) continue;
    builder.add(rng.chance(0.6) ? 'cottonwood' : 'broadleaf', x, h - 0.2, z, rng.range(1, 1.8), rng.range(0, 6.28));
  }
  // Wind turbines along the ridge.
  for (let i = 0; i < 9; i++) {
    const x = RIDGE.x - 1000 + i * 250;
    const z = RIDGE.z + Math.sin(i * 1.3) * 120;
    builder.add('windTurbine', x, grid.heightAt(x, z) - 0.5, z, 1.5, rng.range(0, 6.28));
  }
  // A fenced lane from the strip to the river.
  scatterRow(builder, grid, 'fence', -300, 200, farmRiverX(600) - 100, 600, 8, 1, 0xffffff, rng);
  for (const strip of strips) dressAirstrip(builder, strip, rng, { side: strip.dressSide ?? 1, cabins: 2, cabinKind: 'barn' });
}
