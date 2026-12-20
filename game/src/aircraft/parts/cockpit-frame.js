// Cockpit frame: what the pilot sees of the airframe from the seat. The engine hood stretching
// to the propeller, the glare shield, windshield posts and the roof bar. Shown only in cockpit view.

import * as THREE from '../../../vendor/three.module.min.js';
import { loftBody, strutBetween } from './part-shapes.js';
import { fuselageSectionAt } from './livery-stripes.js';

export function buildCockpitFrame(blueprint, materials) {
  const group = new THREE.Group();
  group.name = 'cockpit-frame';
  const eye = blueprint.eye;
  const nose = blueprint.fuselage[0].z;
  const panelZ = blueprint.panelZ;
  const top = eye[1] - 0.3;
  const stations = [];
  for (let i = 0; i <= 5; i++) {
    const z = nose + ((panelZ - nose) * i) / 5;
    const s = fuselageSectionAt(blueprint.fuselage, z);
    stations.push({ z, w: s.w * 0.96, h: 0.5, y: Math.min(top - 0.25, s.y + s.h / 2 - 0.25) });
  }
  const hood = new THREE.Mesh(loftBody(stations, 8, 0.6), materials.hood);
  hood.name = 'engine-hood';
  group.add(hood);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.03, panelZ - nose - 0.3), materials.accent);
  stripe.position.set(0, stations[3].y + 0.262, (nose + panelZ) / 2);
  stripe.name = 'hood-stripe';
  group.add(stripe);

  const shield = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.07, 0.42), materials.dark);
  shield.position.set(0, top + 0.02, panelZ + 0.12);
  shield.name = 'glare-shield';
  group.add(shield);

  const roofY = eye[1] + 0.46;
  for (const side of [1, -1]) {
    const post = new THREE.Mesh(strutBetween([0.66 * side, top, panelZ + 0.05], [0.6 * side, roofY, panelZ + 0.55], 0.035, 1.6), materials.interior);
    post.name = 'windshield-post';
    group.add(post);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.2), materials.interior);
  roof.position.set(0, roofY + 0.02, panelZ + 0.6);
  roof.name = 'roof-bar';
  group.add(roof);
  group.visible = false;
  return group;
}
