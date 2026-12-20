// The paint and materials of one airframe: body, accent, trim, dark rubber, metal and glass.

import * as THREE from '../../vendor/three.module.min.js';

function paint(color, extra) {
  return new THREE.MeshLambertMaterial(Object.assign({ color, flatShading: true, side: THREE.DoubleSide }, extra || {}));
}

export function createAircraftMaterials(livery) {
  return {
    body: paint(livery.body, { emissive: livery.body, emissiveIntensity: 0.08 }),
    accent: paint(livery.accent, { emissive: livery.accent, emissiveIntensity: 0.1 }),
    trim: paint(livery.trim),
    dark: paint(0x25272c),
    tyre: paint(0x1b1c20),
    metal: paint(0xc9d0d6),
    glass: paint(0x274a6b, { emissive: 0x3a78a8, emissiveIntensity: 0.35 }),
    interior: paint(0x3a3f47),
    propDisc: new THREE.MeshBasicMaterial({ color: 0xdfe6ee, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }),
    propTip: new THREE.MeshBasicMaterial({ color: 0xffd23c, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }),
    navRed: new THREE.MeshBasicMaterial({ color: 0xff3b30 }),
    navGreen: new THREE.MeshBasicMaterial({ color: 0x35e06a }),
    beacon: new THREE.MeshBasicMaterial({ color: 0xffffff }),
  };
}

export function disposeAircraftMaterials(materials) {
  for (const key of Object.keys(materials)) materials[key].dispose();
}
