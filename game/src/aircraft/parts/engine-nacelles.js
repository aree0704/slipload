// Engine nacelles: the wing-mounted engine pods of the twin, each with a cowl lip and exhaust.

import * as THREE from '../../../vendor/three.module.min.js';
import { loftBody } from './part-shapes.js';

export function buildEngineNacelles(blueprint, materials) {
  const group = new THREE.Group();
  group.name = 'engine-nacelles';
  for (const n of blueprint.nacelles) {
    const length = n.zBack - n.zFront;
    const pod = new THREE.Mesh(
      loftBody(
        [
          { z: n.zFront, w: n.w * 0.7, h: n.h * 0.72, y: 0 },
          { z: n.zFront + length * 0.12, w: n.w, h: n.h, y: 0 },
          { z: n.zFront + length * 0.55, w: n.w * 0.95, h: n.h * 0.9, y: -0.02 },
          { z: n.zBack, w: 0.16, h: 0.2, y: -0.12 },
        ],
        8,
        0.75,
      ),
      materials.body,
    );
    pod.position.set(n.x, n.y, 0);
    pod.name = n.x > 0 ? 'nacelle-right' : 'nacelle-left';
    group.add(pod);
    const lip = new THREE.Mesh(
      loftBody(
        [
          { z: n.zFront - 0.02, w: n.w * 0.74, h: n.h * 0.76, y: 0 },
          { z: n.zFront + 0.26, w: n.w + 0.04, h: n.h + 0.04, y: 0 },
        ],
        8,
        0.75,
      ),
      materials.accent,
    );
    lip.position.copy(pod.position);
    lip.name = 'nacelle-cowl-lip';
    group.add(lip);
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 5), materials.metal);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(n.x + (n.x > 0 ? 0.36 : -0.36), n.y - 0.2, n.zFront + 0.9);
    exhaust.name = 'nacelle-exhaust';
    group.add(exhaust);
  }
  return group;
}
