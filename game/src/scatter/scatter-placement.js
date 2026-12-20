// Placement helpers: random fields filtered by a rule, clusters around a point and rows along a line.

import { CORE_HALF } from '../terrain/terrain-grid.js';

const VARIANT_TINTS = [0xffffff, 0xf0f0e0, 0xe4f0d8, 0xfff2dc, 0xdfe8d0];

// Tries `attempts` random points in the core; `rule(x, z, h, flat, rng)` returns a scale or 0.
export function scatterField(builder, grid, rng, kind, attempts, rule, options) {
  const opts = options || {};
  const half = opts.half ?? CORE_HALF - 40;
  const cx = opts.centerX ?? 0;
  const cz = opts.centerZ ?? 0;
  let placed = 0;
  for (let i = 0; i < attempts; i++) {
    const x = cx + rng.range(-half, half);
    const z = cz + rng.range(-half, half);
    const h = grid.heightAt(x, z);
    const flat = grid.flatnessAt(x, z);
    const scale = rule(x, z, h, flat, rng);
    if (!scale) continue;
    const tint = opts.tints ? rng.pick(opts.tints) : rng.pick(VARIANT_TINTS);
    builder.add(kind, x, h - (opts.sink ?? 0.2), z, scale, rng.range(0, Math.PI * 2), tint, opts.stretch ? rng.range(opts.stretch[0], opts.stretch[1]) : 1);
    placed++;
  }
  return placed;
}

// A tight group of objects around a point, kept off water and cliffs.
export function scatterCluster(builder, grid, rng, kind, cx, cz, radius, count, options) {
  const opts = options || {};
  let placed = 0;
  for (let i = 0; i < count * 4 && placed < count; i++) {
    const a = rng.range(0, Math.PI * 2);
    const r = radius * Math.sqrt(rng());
    const x = cx + Math.cos(a) * r;
    const z = cz + Math.sin(a) * r;
    const h = grid.heightAt(x, z);
    if (h < (opts.minHeight ?? 1) || grid.flatnessAt(x, z) < (opts.minFlat ?? 0.9)) continue;
    if (opts.avoid && opts.avoid(x, z)) continue;
    const tint = opts.tints ? rng.pick(opts.tints) : 0xffffff;
    const turn = opts.alignTurn !== undefined ? opts.alignTurn + (rng.chance(0.5) ? Math.PI / 2 : 0) : rng.range(0, Math.PI * 2);
    builder.add(kind, x, h - 0.1, z, rng.range(opts.minScale ?? 0.9, opts.maxScale ?? 1.2), turn, tint);
    placed++;
  }
  return placed;
}

// Objects spaced along a straight line: fences, hedgerows, runway markers, power poles.
export function scatterRow(builder, grid, kind, x0, z0, x1, z1, spacing, scale, tint, jitterRng) {
  const length = Math.hypot(x1 - x0, z1 - z0);
  const steps = Math.max(1, Math.floor(length / spacing));
  const turn = Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let x = x0 + (x1 - x0) * t;
    let z = z0 + (z1 - z0) * t;
    if (jitterRng) {
      x += jitterRng.range(-1.5, 1.5);
      z += jitterRng.range(-1.5, 1.5);
    }
    const h = grid.heightAt(x, z);
    builder.add(kind, x, h - 0.1, z, scale * (jitterRng ? jitterRng.range(0.85, 1.2) : 1), turn, tint ?? 0xffffff);
  }
  return steps + 1;
}
