// Palm: a leaning trunk and a star of drooping fronds. Tropical coast beaches.

import * as THREE from '../../vendor/three.module.min.js';
import { mergeParts, cylinder } from './geometry-merge.js';

export function palmTreeGeometry() {
  const parts = [];
  const lean = new THREE.Matrix4().makeRotationZ(0.14);
  const trunk = cylinder(0.22, 0.36, 7.5, 5, 0, 0, 0, 0xa9875a, true);
  trunk.matrix = lean;
  parts.push(trunk);
  for (let i = 0; i < 7; i++) {
    const frond = new THREE.ConeGeometry(0.75, 4.6, 3, 1, true);
    frond.scale(1, 1, 0.25);
    frond.rotateZ(-Math.PI / 2 - 0.45);
    frond.translate(2.0, -0.5, 0);
    const m = new THREE.Matrix4().makeRotationY((i / 7) * Math.PI * 2);
    m.premultiply(new THREE.Matrix4().makeTranslation(-1.05, 7.5, 0));
    parts.push({ geometry: frond, color: i % 2 ? 0x3fa548 : 0x57b84e, matrix: m });
  }
  return mergeParts(parts);
}
