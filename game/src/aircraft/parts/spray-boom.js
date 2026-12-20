// Spray boom: the duster's pipe under the trailing edge with nozzles and hangers, and the belly hopper gate.

import * as THREE from '../../../vendor/three.module.min.js';

export function buildSprayBoom(blueprint, materials) {
  const group = new THREE.Group();
  group.name = 'spray-boom';
  const b = blueprint.sprayBoom;
  if (!b) return { group, nozzles: [] };
  const rise = Math.tan(((blueprint.wing.dihedralDeg || 0) * Math.PI) / 180);
  const nozzles = [];
  for (const side of [1, -1]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, b.halfSpan, 5), materials.metal);
    pipe.rotation.z = Math.PI / 2 - Math.atan(rise) * side;
    pipe.position.set((b.halfSpan / 2 + 0.4) * side, b.y + rise * (b.halfSpan / 2 + 0.4), b.z);
    pipe.name = 'spray-pipe';
    group.add(pipe);
    for (let i = 0; i < b.nozzles; i++) {
      const x = (0.6 + (i / (b.nozzles - 1)) * (b.halfSpan - 0.4)) * side;
      const y = b.y + rise * Math.abs(x);
      const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 5), materials.accent);
      nozzle.position.set(x, y - 0.08, b.z + 0.02);
      nozzle.rotation.x = Math.PI;
      nozzle.name = 'spray-nozzle';
      group.add(nozzle);
      nozzles.push(new THREE.Vector3(x, y - 0.15, b.z));
      if (i % 3 === 0) {
        const hanger = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.03), materials.trim);
        hanger.position.set(x, y + 0.1, b.z);
        hanger.name = 'boom-hanger';
        group.add(hanger);
      }
    }
  }
  const gate = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.7), materials.metal);
  gate.position.set(0, -0.72, -0.6);
  gate.name = 'hopper-gate';
  group.add(gate);
  return { group, nozzles };
}
