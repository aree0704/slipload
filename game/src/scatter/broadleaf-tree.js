// Broadleaf tree: a trunk with a lumpy crown. Farmland hedgerows, river banks, coast groves.

import { mergeParts, cylinder, blob } from './geometry-merge.js';

export function broadleafTreeGeometry() {
  return mergeParts([
    cylinder(0.32, 0.5, 3.4, 5, 0, 0, 0, 0x6e4b2c, true),
    blob(2.9, 0, 1, 0.85, 1, 0, 5.2, 0, 0x4f9a3c),
    blob(2.0, 0, 1, 0.9, 1, 1.6, 4.4, 0.6, 0x5aa844),
    blob(1.8, 0, 1, 0.9, 1, -1.4, 4.6, -0.7, 0x468c36),
  ]);
}

// Cottonwood: a tall golden-green crown that lines the canyon river.
export function cottonwoodGeometry() {
  return mergeParts([
    cylinder(0.3, 0.46, 4.0, 5, 0, 0, 0, 0x8a7355, true),
    blob(2.6, 0, 1, 1.25, 1, 0, 6.6, 0, 0x9cc24a),
    blob(1.9, 0, 1, 1.0, 1, 1.3, 5.2, -0.5, 0x86b23f),
  ]);
}
