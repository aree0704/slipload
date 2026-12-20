// Rocks: boulders for wall bases and shores, tall spires for canyon hoodoos and sea stacks.

import { mergeParts, blob, cylinder } from './geometry-merge.js';

export function boulderGeometry(color, colorB) {
  return mergeParts([
    blob(1.5, 0, 1.2, 0.8, 1, 0, 0.8, 0, color ?? 0xb4583a),
    blob(0.9, 0, 1, 0.8, 1.2, 1.4, 0.5, 0.4, colorB ?? 0x9c4a30),
  ]);
}

// A banded rock pillar with a cap stone.
export function rockSpireGeometry(colors) {
  const c = colors || [0xb9532f, 0xd98a52, 0x9a4028, 0xe2b07a];
  return mergeParts([
    cylinder(2.6, 3.6, 6, 6, 0, 0, 0, c[0]),
    cylinder(2.2, 2.6, 5, 6, 0, 6, 0, c[1]),
    cylinder(1.9, 2.2, 5, 6, 0, 11, 0, c[2]),
    cylinder(2.5, 1.9, 2.2, 6, 0, 16, 0, c[3]),
  ]);
}

// A wide sea stack with a grassy top.
export function seaStackGeometry() {
  return mergeParts([
    blob(1, 1, 12, 5, 10, -1, 0, 0, 0xc29b75),
    cylinder(7.5, 10, 12, 7, 0, -4, 0, 0xe2c29a),
    cylinder(6.2, 7.5, 12, 7, 0, 8, 0, 0xf6e1ba),
    cylinder(5.0, 6.2, 8, 7, 0, 20, 0, 0xb9a387),
    blob(1, 0, 7, 14, 6, -4, 6, 2, 0xd8c3b3),
    blob(1, 0, 5, 10, 7, 6, 5, -1, 0xafa19a),
    blob(1, 1, 6.2, 2.8, 5.8, 0, 28, 0, 0x98db42),
    blob(1, 0, 4, 3, 4, 2, 29, 1, 0x60ac42),
    blob(1, 0, 5, 2, 4, -5, 18, 2, 0x6fc439),
  ]);
}
