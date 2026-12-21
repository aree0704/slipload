// Fuselage: the lofted body, the engine cowl ring, and the dark anti-glare panel ahead of the screen.

import * as THREE from '../../../vendor/three.module.min.js';
import { loftBody } from './part-shapes.js';

export function buildFuselage(blueprint, materials) {
  const group = new THREE.Group();
  group.name = 'fuselage';
  const sections = blueprint.fuselage;
  if (blueprint.cargoBay) {
    const boom = new THREE.Mesh(loftBody(sections.slice(-2), 10, 0.72), materials.body);
    boom.name = 'tail-boom';
    group.add(boom);
  }
  const body = new THREE.Mesh(loftBody(blueprint.cargoBay ? sections.slice(0, -2) : sections, 10, 0.72), materials.body);
  body.name = 'fuselage-body';
  group.add(body);

  const ring = blueprint.cowlRing;
  if (ring) {
    const cowl = new THREE.Mesh(
      loftBody(
        [
          { z: ring.z - ring.length / 2, w: ring.w * 0.92, h: ring.h * 0.92, y: -0.03 },
          { z: ring.z, w: ring.w + 0.05, h: ring.h + 0.05, y: -0.03 },
          { z: ring.z + ring.length / 2, w: ring.w + 0.06, h: ring.h + 0.06, y: -0.02 },
        ],
        10,
        0.72,
      ),
      materials.accent,
    );
    cowl.name = 'engine-cowl';
    group.add(cowl);
    const intake = new THREE.Mesh(new THREE.BoxGeometry(ring.w * 0.5, 0.16, 0.1), materials.dark);
    intake.position.set(0, -ring.h * 0.3, ring.z - ring.length / 2 - 0.26);
    intake.name = 'cowl-intake';
    group.add(intake);
  }

  // Exhaust stack on the right side of the cowl.
  const first = blueprint.fuselage[1];
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 5), materials.metal);
  exhaust.rotation.x = Math.PI / 2 - 0.3;
  exhaust.position.set(first.w / 2 - 0.05, -first.h / 2 + 0.05, first.z + 0.5);
  exhaust.name = 'exhaust-stack';
  if (!blueprint.nacelles.length) group.add(exhaust);
  return group;
}
