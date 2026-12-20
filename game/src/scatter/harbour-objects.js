// Harbour objects: fishing boat, sail boat, channel buoy and a timber jetty section.

import * as THREE from '../../vendor/three.module.min.js';
import { mergeParts, box, cylinder, cone } from './geometry-merge.js';

function hull(length, beam, depth, color) {
  const g = new THREE.CylinderGeometry(beam / 2, beam / 3, length, 6, 1);
  g.rotateX(Math.PI / 2);
  g.scale(1, depth / beam, 1);
  g.translate(0, depth * 0.2, 0);
  return { geometry: g, color };
}

export function fishingBoatGeometry() {
  return mergeParts([
    hull(11, 3.6, 2.2, 0xf4f1e8),
    box(3.2, 0.3, 10, 0, 1.0, 0, 0xc98d4f),
    box(2.4, 2.2, 3, 0, 2.1, -1.5, 0xfdfdfd),
    box(2.6, 0.3, 3.2, 0, 3.3, -1.5, 0xd8412f),
    cylinder(0.08, 0.08, 4.5, 4, 0, 1.2, 2.5, 0x6b4a2e),
    box(3.7, 0.5, 11.1, 0, 0.55, 0, 0x1f6fb5),
  ]);
}

export function sailBoatGeometry() {
  const sail = new THREE.BufferGeometry();
  sail.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 1.4, 0.3, 0, 10.5, 0.3, 0, 1.4, -4.2, 0, 1.4, -4.2, 0, 10.5, 0.3, 0, 1.4, 0.3]), 3));
  sail.computeVertexNormals();
  const jib = new THREE.BufferGeometry();
  jib.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 1.4, 0.7, 0, 1.4, 4.2, 0, 9, 0.7, 0, 9, 0.7, 0, 1.4, 4.2, 0, 1.4, 0.7]), 3));
  jib.computeVertexNormals();
  return mergeParts([
    hull(9, 2.8, 1.8, 0xffffff),
    cylinder(0.09, 0.09, 10.5, 4, 0, 0.9, 0.5, 0xd7d0c0),
    { geometry: sail, color: 0xfffaf0 },
    { geometry: jib, color: 0xff8a3c },
  ]);
}

export function buoyGeometry() {
  return mergeParts([
    cylinder(0.9, 1.1, 1.4, 6, 0, -0.3, 0, 0xe8402e),
    cone(0.8, 1.8, 6, 0, 1.1, 0, 0xfaf6ea),
    cylinder(0.12, 0.12, 1.2, 4, 0, 2.8, 0, 0x333333),
  ]);
}

// An 18 m jetty section on piles.
export function jettyGeometry() {
  const parts = [box(4, 0.4, 18, 0, 1.4, 0, 0xb48a5a)];
  for (let i = -1; i <= 1; i++) {
    parts.push(cylinder(0.25, 0.25, 4, 5, -1.7, -2.4, i * 7.5, 0x6b4a2e));
    parts.push(cylinder(0.25, 0.25, 4, 5, 1.7, -2.4, i * 7.5, 0x6b4a2e));
  }
  return mergeParts(parts);
}
