// Pine: a trunk and three stacked needle cones. Canyon banks and alpine forest.

import { mergeParts, cone, cylinder } from './geometry-merge.js';

export function pineTreeGeometry() {
  return mergeParts([
    cylinder(0.28, 0.4, 3.2, 4, 0, 0, 0, 0x6b4a2e, true),
    cone(3.1, 5.2, 6, 0, 2.2, 0, 0x2f6b3a, true),
    cone(2.3, 4.4, 6, 0, 5.2, 0, 0x37793f, true),
    cone(1.4, 3.6, 6, 0, 8.0, 0, 0x418847, true),
  ]);
}

// A darker, taller spruce for the alpine valley.
export function spruceTreeGeometry() {
  return mergeParts([
    cylinder(0.3, 0.42, 3.0, 4, 0, 0, 0, 0x5a3f28, true),
    cone(2.6, 6.0, 5, 0, 2.0, 0, 0x1f4f33, true),
    cone(1.9, 5.2, 5, 0, 5.6, 0, 0x265b3a, true),
    cone(1.1, 4.2, 5, 0, 9.4, 0, 0x2e6842, true),
  ]);
}
