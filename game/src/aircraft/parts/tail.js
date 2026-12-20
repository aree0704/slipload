// Tail: horizontal stabiliser with a hinged elevator, the fin with a hinged rudder and a tip accent.

import * as THREE from '../../../vendor/three.module.min.js';
import { wingPanel, finPanel } from './part-shapes.js';

export function buildTail(blueprint, materials) {
  const group = new THREE.Group();
  group.name = 'tail';
  const s = blueprint.stabiliser;
  const stabGeometry = wingPanel({ span: s.halfSpan, rootChord: s.rootChord * 0.62, tipChord: s.tipChord * 0.62, thickness: 0.12, sweep: 0.25, taperBias: 0, steps: 1 });
  for (const side of [1, -1]) {
    const stab = new THREE.Mesh(stabGeometry, materials.body);
    stab.scale.x = side;
    stab.position.set(0, s.y, s.z);
    stab.name = side > 0 ? 'stabiliser-right' : 'stabiliser-left';
    group.add(stab);
  }
  const elevator = new THREE.Group();
  elevator.position.set(0, s.y, s.z + s.rootChord * 0.62);
  const elevatorMesh = new THREE.Mesh(new THREE.BoxGeometry(s.halfSpan * 2 - 0.2, 0.06, s.rootChord * 0.36), materials.accent);
  elevatorMesh.position.z = s.rootChord * 0.2;
  elevator.add(elevatorMesh);
  elevator.name = 'elevator';
  group.add(elevator);

  const f = blueprint.fin;
  const fin = new THREE.Mesh(finPanel({ height: f.height, rootChord: f.rootChord * 0.62, tipChord: f.tipChord * 0.6, sweep: 0.65 }), materials.body);
  fin.position.set(0, f.y, f.z);
  fin.name = 'fin';
  group.add(fin);
  const finTip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, f.tipChord * 0.95), materials.accent);
  finTip.position.set(0, f.y + f.height - 0.1, f.z + 0.65 + f.tipChord * 0.42);
  finTip.name = 'fin-tip';
  group.add(finTip);

  const rudder = new THREE.Group();
  rudder.position.set(0, f.y + 0.1, f.z + f.rootChord * 0.66);
  const rudderMesh = new THREE.Mesh(new THREE.BoxGeometry(0.07, f.height * 0.86, f.rootChord * 0.34), materials.accent);
  rudderMesh.position.set(0, f.height * 0.43, f.rootChord * 0.2);
  if (blueprint.racingStripes) {
    rudderMesh.material = materials.body;
    for (let i = 0; i < 2; i++) {
      const slash = new THREE.Mesh(new THREE.BoxGeometry(0.18, i ? 0.08 : 0.24, 0.93), materials.accent);
      slash.position.set(0, f.y + 1.08 + i * 0.25, f.z + 0.94);
      slash.rotation.x = 0.27;
      group.add(slash);
    }
  }
  rudder.add(rudderMesh);
  rudder.name = 'rudder';
  group.add(rudder);

  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 4), materials.navRed);
  beacon.position.set(0, f.y + f.height + 0.12, f.z + 0.8);
  beacon.name = 'tail-beacon';
  group.add(beacon);
  return { group, elevator, rudder, beacon };
}
