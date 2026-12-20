// Farm objects: red barn, grain silo, round hay bale, fence panel and a grazing cow.

import * as THREE from '../../vendor/three.module.min.js';
import { mergeParts, box, roof, cylinder, blob } from './geometry-merge.js';

export function barnGeometry() {
  return mergeParts([
    box(12, 6, 18, 0, 3, 0, 0xc23a2b),
    roof(13.4, 4.2, 19, 0, 6, 0, 0x5a5f66),
    box(4.4, 4.2, 0.3, 0, 2.1, 9.1, 0xf3ead8),
    box(12.2, 0.5, 18.2, 0, 5.9, 0, 0xf3ead8),
    box(2, 1.6, 0.3, 0, 7, 9.1, 0xf3ead8),
  ]);
}

export function siloGeometry() {
  const dome = new THREE.SphereGeometry(2.6, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2);
  dome.translate(0, 14, 0);
  return mergeParts([
    cylinder(2.6, 2.6, 14, 8, 0, 0, 0, 0xd9dde2),
    { geometry: dome, color: 0x9aa5b1 },
    cylinder(2.7, 2.7, 0.5, 8, 0, 4.5, 0, 0x8d98a4),
    cylinder(2.7, 2.7, 0.5, 8, 0, 9.5, 0, 0x8d98a4),
  ]);
}

export function hayBaleGeometry() {
  const g = new THREE.CylinderGeometry(1.1, 1.1, 1.5, 8);
  g.rotateZ(Math.PI / 2);
  g.translate(0, 1.1, 0);
  return mergeParts([{ geometry: g, color: 0xe6c768 }]);
}

// A 6 m fence panel: two rails on three posts.
export function fencePanelGeometry() {
  return mergeParts([
    box(6, 0.14, 0.1, 0, 0.6, 0, 0xe9e2cf),
    box(6, 0.14, 0.1, 0, 1.1, 0, 0xe9e2cf),
    box(0.16, 1.4, 0.16, -3, 0.7, 0, 0xcfc6ae),
    box(0.16, 1.4, 0.16, 0, 0.7, 0, 0xcfc6ae),
    box(0.16, 1.4, 0.16, 3, 0.7, 0, 0xcfc6ae),
  ]);
}

export function cowGeometry() {
  return mergeParts([
    box(2.0, 1.0, 0.9, 0, 1.2, 0, 0xfaf7f0),
    box(0.7, 0.7, 0.6, 1.25, 1.5, 0, 0x2b2622),
    box(0.9, 0.5, 0.92, -0.3, 1.45, 0, 0x2b2622),
    box(0.2, 0.8, 0.2, 0.75, 0.4, 0.3, 0xe8e0d0),
    box(0.2, 0.8, 0.2, 0.75, 0.4, -0.3, 0xe8e0d0),
    box(0.2, 0.8, 0.2, -0.75, 0.4, 0.3, 0xe8e0d0),
    box(0.2, 0.8, 0.2, -0.75, 0.4, -0.3, 0xe8e0d0),
    blob(0.01, 0, 1, 1, 1, 0, 0, 0, 0xffffff),
  ]);
}
