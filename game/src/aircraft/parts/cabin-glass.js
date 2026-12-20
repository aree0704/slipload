// Cabin glazing: the raked windshield, side windows, or the duster's bubble canopy with its frame.

import * as THREE from '../../../vendor/three.module.min.js';
import { loftBody } from './part-shapes.js';

export function buildCabinGlass(blueprint, materials) {
  const group = new THREE.Group();
  group.name = 'cabin-glass';
  const win = blueprint.windows;
  if (win.windshield) {
    const ws = win.windshield;
    const shield = new THREE.Mesh(new THREE.BoxGeometry(ws.w, ws.h, 0.06), materials.glass);
    shield.position.set(0, ws.y, ws.z);
    shield.rotation.x = ws.tilt;
    shield.name = 'windshield';
    group.add(shield);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, ws.h, 0.08), materials.body);
    post.position.copy(shield.position);
    post.rotation.x = ws.tilt;
    post.position.z -= 0.02;
    post.name = 'windshield-centre-post';
    group.add(post);
  }
  for (const s of win.side) {
    for (const side of [1, -1]) {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.05, s.h, s.length), materials.glass);
      pane.position.set((s.w / 2 - 0.005) * side, s.y, s.z);
      pane.name = 'side-window';
      group.add(pane);
    }
  }
  if (blueprint.canopy) {
    const c = blueprint.canopy;
    const bubble = new THREE.Mesh(
      loftBody(
        [
          { z: c.z - c.length * 0.55, w: c.w * 0.5, h: 0.2, y: c.y - c.h * 0.4 },
          { z: c.z - c.length * 0.25, w: c.w, h: c.h, y: c.y },
          { z: c.z + c.length * 0.2, w: c.w, h: c.h * 0.95, y: c.y },
          { z: c.z + c.length * 0.6, w: c.w * 0.5, h: 0.3, y: c.y - c.h * 0.3 },
        ],
        8,
        0.8,
      ),
      materials.glass,
    );
    bubble.name = 'bubble-canopy';
    group.add(bubble);
    const hoop = new THREE.Mesh(new THREE.BoxGeometry(c.w + 0.06, c.h + 0.04, 0.07), materials.body);
    hoop.position.set(0, c.y, c.z - c.length * 0.02);
    hoop.name = 'canopy-roll-hoop';
    group.add(hoop);
  }
  return group;
}
