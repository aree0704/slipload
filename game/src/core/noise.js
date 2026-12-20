// Value noise and its fractal sums: the raw material of every terrain generator.

import { hash2 } from './random.js';

function fade(t) {
  return t * t * (3 - 2 * t);
}

// Smooth value noise in 0..1 on a unit lattice.
export function valueNoise(x, z, seed) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = fade(x - ix);
  const fz = fade(z - iz);
  const a = hash2(ix, iz, seed);
  const b = hash2(ix + 1, iz, seed);
  const c = hash2(ix, iz + 1, seed);
  const d = hash2(ix + 1, iz + 1, seed);
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}

// Fractal sum of value noise, normalised to 0..1.
export function fbm(x, z, octaves, seed) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let fx = x;
  let fz = z;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise(fx, fz, seed + i * 17);
    norm += amp;
    amp *= 0.5;
    fx = fx * 2.03 + 11.7;
    fz = fz * 2.03 - 5.3;
  }
  return sum / norm;
}

// Ridged fractal in 0..1: sharp crests, for mountain ranges and side canyons.
export function ridged(x, z, octaves, seed) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let fx = x;
  let fz = z;
  for (let i = 0; i < octaves; i++) {
    const n = 1 - Math.abs(valueNoise(fx, fz, seed + i * 31) * 2 - 1);
    sum += amp * n * n;
    norm += amp;
    amp *= 0.5;
    fx = fx * 2.1 + 3.1;
    fz = fz * 2.1 + 7.9;
  }
  return sum / norm;
}

// Distance to the nearest jittered cell point and that cell's id hash: field patchwork, reef patches.
export function cellNoise(x, z, seed, out) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  let best = 9;
  let second = 9;
  let id = 0;
  for (let dz = -1; dz <= 1; dz++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = ix + dx;
      const cz = iz + dz;
      const px = cx + 0.15 + 0.7 * hash2(cx, cz, seed);
      const pz = cz + 0.15 + 0.7 * hash2(cx, cz, seed + 53);
      const d = Math.hypot(px - x, pz - z);
      if (d < best) {
        second = best;
        best = d;
        id = hash2(cx, cz, seed + 97);
      } else if (d < second) {
        second = d;
      }
    }
  }
  out.distance = best;
  out.edge = second - best;
  out.id = id;
  return out;
}
