// Tall landmarks visible from far off: the striped lighthouse, the wind turbine, the windsock mast
// and the radio mast at each airstrip.

import * as THREE from '../../vendor/three.module.min.js';
import { mergeParts, box, cylinder, cone } from './geometry-merge.js';

export function lighthouseGeometry() {
  const parts = [];
  const bands = [0xffffff, 0xe23b2e, 0xffffff, 0xe23b2e, 0xffffff];
  let y = 0;
  let r = 4.2;
  for (const color of bands) {
    parts.push(cylinder(r - 0.45, r, 6, 10, 0, y, 0, color));
    y += 6;
    r -= 0.45;
  }
  parts.push(cylinder(3.0, 3.0, 0.6, 10, 0, y, 0, 0x30343a));
  parts.push(cylinder(1.5, 1.5, 3, 8, 0, y + 0.6, 0, 0xfff3a8));
  parts.push(cone(2.2, 2.6, 8, 0, y + 3.6, 0, 0xd2332a));
  parts.push(box(9, 4, 7, 7, 2, 0, 0xfaf3e0));
  parts.push(box(9.6, 0.8, 7.6, 7, 4.3, 0, 0xd2552f));
  return mergeParts(parts);
}

// A three-blade turbine, 60 m to the hub; blades are static at a fixed pitch.
export function windTurbineGeometry() {
  const parts = [cylinder(1.0, 2.0, 60, 8, 0, 0, 0, 0xf4f6f8)];
  parts.push(box(2.6, 2.6, 7, 0, 61, 0.5, 0xe8ecef));
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.BoxGeometry(1.6, 27, 0.4);
    blade.translate(0, 14.5, 0);
    const m = new THREE.Matrix4().makeRotationZ((i / 3) * Math.PI * 2 + 0.3);
    m.premultiply(new THREE.Matrix4().makeTranslation(0, 61, 4.2));
    parts.push({ geometry: blade, color: 0xffffff, matrix: m });
  }
  parts.push(cone(1.2, 2.2, 8, 0, 60, 4.6, 0xd94a35));
  return mergeParts(parts);
}

export function windsockGeometry() {
  const sock = new THREE.CylinderGeometry(0.75, 0.3, 4.2, 6, 1, true);
  sock.rotateZ(Math.PI / 2);
  sock.translate(2.2, 7.6, 0);
  return mergeParts([
    cylinder(0.1, 0.14, 8, 4, 0, 0, 0, 0xe8e8e8),
    { geometry: sock, color: 0xff7a1a },
    box(1.2, 0.5, 1.2, 0, 0.25, 0, 0x9a9a9a),
  ]);
}

export function radioMastGeometry() {
  return mergeParts([
    cylinder(0.25, 0.5, 26, 4, 0, 0, 0, 0xe2473a),
    cylinder(0.26, 0.4, 6, 4, 0, 6, 0, 0xffffff),
    cylinder(0.26, 0.32, 6, 4, 0, 18, 0, 0xffffff),
    box(3, 2.4, 3, 2.5, 1.2, 0, 0xd8d2c2),
  ]);
}

// White edge marker cone set beside runways.
export function runwayMarkerGeometry() {
  return mergeParts([cone(0.7, 1.3, 6, 0, 0, 0, 0xffffff), cylinder(0.75, 0.75, 0.25, 6, 0, 0, 0, 0xff6a1f)]);
}
