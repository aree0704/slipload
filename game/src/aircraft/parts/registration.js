// Registration letters: painted on both sides of the rear fuselage and large on the upper left wing.

import * as THREE from '../../../vendor/three.module.min.js';

function letterTexture(text, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, 256, 64);
  g.font = 'italic 900 56px "Arial Black", Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(text, 128, 35, 252);
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function buildRegistration(blueprint, spec) {
  const group = new THREE.Group();
  group.name = 'registration-letters';
  const css = spec.id === 'dunlin' ? '#ffffff' : `#${spec.livery.trim.toString(16).padStart(6, '0')}`;
  const texture = letterTexture(spec.registration, css);
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  const half = blueprint.registrationHalfWidth;
  for (const side of [1, -1]) {
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(2.22, 0.58), material);
    plate.position.set((half + 0.06) * side, blueprint.registrationY + 0.22, blueprint.registrationZ);
    plate.rotation.y = (side * (Math.PI - 0.27)) / 2;
    if (blueprint.cargoBay) {
      plate.position.set(0.98 * side, -0.675, 1.9);
      plate.rotation.y = side * Math.PI / 2;
      plate.scale.set(1.26, 0.45, 1);
    }
    plate.name = side > 0 ? 'registration-right' : 'registration-left';
    group.add(plate);
  }
  const w = blueprint.wing;
  const wingPlate = new THREE.Mesh(new THREE.PlaneGeometry(3.65, 1.15), material);
  wingPlate.rotation.x = -Math.PI / 2;
  wingPlate.rotation.z = THREE.MathUtils.degToRad(-w.dihedralDeg);
  wingPlate.position.set(-w.halfSpan * 0.50, w.y + w.thickness * 0.5 + Math.tan((w.dihedralDeg * Math.PI) / 180) * w.halfSpan * 0.50 + 0.02, w.z + w.rootChord * 0.50);
  wingPlate.name = 'registration-wing';
  group.add(wingPlate);
  return { group, texture, material };
}
