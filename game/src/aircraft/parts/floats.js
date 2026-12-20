// Floats: twin stepped hulls under the fuselage with N-struts, spreader bars and water rudders.

import * as THREE from '../../../vendor/three.module.min.js';
import { loftBody, strutBetween } from './part-shapes.js';

export function buildFloats(blueprint, materials) {
  const f = blueprint.gear;
  const group = new THREE.Group();
  group.name = 'floats';
  const L = f.floatLength;
  const hull = loftBody(
    [
      { z: -L * 0.5, w: 0.1, h: 0.16, y: 0.2 },
      { z: -L * 0.36, w: f.floatWidth * 0.8, h: f.floatHeight * 0.8, y: 0.06 },
      { z: -L * 0.05, w: f.floatWidth, h: f.floatHeight, y: 0 },
      { z: L * 0.08, w: f.floatWidth, h: f.floatHeight, y: 0 },
      { z: L * 0.1, w: f.floatWidth * 0.94, h: f.floatHeight * 0.66, y: 0.14 },
      { z: L * 0.5, w: 0.14, h: 0.2, y: 0.3 },
    ],
    8,
    0.8,
  );
  for (const side of [1, -1]) {
    const x = f.floatX * side;
    const floatMesh = new THREE.Mesh(hull, materials.body);
    floatMesh.position.set(x, f.floatY, f.floatZ);
    floatMesh.name = side > 0 ? 'float-right' : 'float-left';
    group.add(floatMesh);
    const keel = new THREE.Mesh(new THREE.BoxGeometry(f.floatWidth * 0.9, 0.2, L * 0.62), materials.accent);
    keel.position.set(x, f.floatY - f.floatHeight * 0.36, f.floatZ - L * 0.1);
    keel.name = 'float-keel-stripe';
    group.add(keel);
    const top = f.floatY + f.floatHeight * 0.45;
    for (const z of [-1.1, 0.5]) {
      const strut = new THREE.Mesh(strutBetween([f.strutTop[0] * side, f.strutTop[1], z], [x, top, f.floatZ + z], 0.05, 2.4), materials.trim);
      strut.name = 'float-strut';
      group.add(strut);
    }
    const diagonal = new THREE.Mesh(strutBetween([f.strutTop[0] * side, f.strutTop[1], -1.1], [x, top, f.floatZ + 0.5], 0.035, 1.8), materials.trim);
    diagonal.name = 'float-diagonal';
    group.add(diagonal);
    const rudder = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.35), materials.metal);
    rudder.position.set(x, f.floatY - 0.1, f.floatZ + L * 0.5 + 0.1);
    rudder.name = 'water-rudder';
    group.add(rudder);
  }
  for (const z of [-1.1, 0.5]) {
    const bar = new THREE.Mesh(strutBetween([-f.floatX, f.floatY + f.floatHeight * 0.4, f.floatZ + z], [f.floatX, f.floatY + f.floatHeight * 0.4, f.floatZ + z], 0.045, 2.2), materials.trim);
    bar.name = 'float-spreader-bar';
    group.add(bar);
  }
  return { group, wheels: [] };
}
