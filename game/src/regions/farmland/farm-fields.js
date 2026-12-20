// Marrow Downs field layout: a patchwork of fields on a grid turned 14 degrees off north, each
// field a crop with its own colour and row direction. The paint, the hedgerow scatter and the
// crop-dusting lanes all read the same layout so they line up.

import { hash2 } from '../../core/random.js';

const SEED = 9127;
export const FIELD_ANGLE = (14 * Math.PI) / 180;
export const FIELD_W = 190;
export const FIELD_D = 150;
const COS = Math.cos(FIELD_ANGLE);
const SIN = Math.sin(FIELD_ANGLE);

export const CROPS = [
  { name: 'WHEAT', color: 0xe8c95a, rows: 0xd4b246 },
  { name: 'BARLEY', color: 0xd8d98a, rows: 0xc3c272 },
  { name: 'RAPESEED', color: 0xf2e22e, rows: 0xd9c91e },
  { name: 'PASTURE', color: 0x7fc35a, rows: 0x6fb04c },
  { name: 'LUCERNE', color: 0x5fae4e, rows: 0x509a42 },
  { name: 'PLOUGHED', color: 0xa77b52, rows: 0x8e6644 },
  { name: 'SUNFLOWER', color: 0xf0c232, rows: 0x6f9a3a },
];

// Field-space coordinates of a world point.
export function toField(x, z) {
  return { u: x * COS - z * SIN, v: x * SIN + z * COS };
}

export function fromField(u, v) {
  return { x: u * COS + v * SIN, z: -u * SIN + v * COS };
}

// The field a point falls in: its cell, crop, local position and row phase.
export function fieldAt(x, z) {
  const { u, v } = toField(x, z);
  const iu = Math.floor(u / FIELD_W);
  const iv = Math.floor(v / FIELD_D);
  const h = hash2(iu, iv, SEED);
  const crop = CROPS[Math.floor(h * CROPS.length) % CROPS.length];
  const lu = u - iu * FIELD_W;
  const lv = v - iv * FIELD_D;
  const along = h > 0.5;
  // Rows 18 m apart: as fine as the baked ground texture (about 8 m a texel) can show.
  const rowPhase = 0.5 + 0.5 * Math.sin(((along ? lu : lv) / 18) * Math.PI * 2);
  const edge = Math.min(lu, FIELD_W - lu, lv, FIELD_D - lv);
  return { iu, iv, crop, lu, lv, rowPhase, edge, hash: h };
}

// Spray lanes along the long axis of a field: centre lines a boom-width apart.
export function fieldLanes(iu, iv, count, spacing) {
  const lanes = [];
  const v0 = iv * FIELD_D + FIELD_D / 2 - ((count - 1) * spacing) / 2;
  for (let i = 0; i < count; i++) {
    const v = v0 + i * spacing;
    const a = fromField(iu * FIELD_W + 12, v);
    const b = fromField(iu * FIELD_W + FIELD_W - 12, v);
    // Alternate direction so the lanes are flown as a back-and-forth pattern.
    lanes.push(i % 2 ? { ax: b.x, az: b.z, bx: a.x, bz: a.z } : { ax: a.x, az: a.z, bx: b.x, bz: b.z });
  }
  return lanes;
}

// Centre of a field in world coordinates.
export function fieldCentre(iu, iv) {
  return fromField(iu * FIELD_W + FIELD_W / 2, iv * FIELD_D + FIELD_D / 2);
}
