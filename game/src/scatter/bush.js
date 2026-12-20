// Low shrubs: sagebrush and juniper for dry ground, hedge clumps for field edges.

import { mergeParts, blob } from './geometry-merge.js';

export function sageBushGeometry() {
  return mergeParts([
    blob(1.2, 0, 1, 0.6, 1, 0, 0.6, 0, 0x8a9a5b),
    blob(0.8, 0, 1, 0.6, 1, 0.9, 0.45, 0.3, 0x7b8c50),
  ]);
}

export function juniperGeometry() {
  return mergeParts([
    blob(1.7, 0, 1, 0.95, 1, 0, 1.5, 0, 0x4c6b3a),
    blob(1.2, 0, 1, 0.9, 1, 0.9, 1.0, -0.5, 0x587a42),
    blob(1.0, 0, 1, 0.8, 1, -0.8, 0.9, 0.5, 0x41603a),
  ]);
}

export function hedgeClumpGeometry() {
  return mergeParts([
    blob(1.6, 0, 1.5, 0.8, 0.8, 0, 1.1, 0, 0x3f7f34),
    blob(1.3, 0, 1.3, 0.8, 0.8, 2.0, 1.0, 0.2, 0x4a8c3a),
  ]);
}
