// Collects scattered objects by kind and turns each kind into one InstancedMesh.

import * as THREE from '../../vendor/three.module.min.js';
import { scatterMaterial } from './geometry-merge.js';
import { SCATTER_KINDS } from './scatter-kinds.js';

const DUMMY = new THREE.Object3D();
const TINT = new THREE.Color();

export function createScatterBuilder() {
  const lists = new Map();
  return {
    // Adds one instance; `tint` (0xRRGGBB) multiplies the kind's own colours.
    add(kind, x, y, z, scale, turn, tint, stretch) {
      let list = lists.get(kind);
      if (!list) {
        list = [];
        lists.set(kind, list);
      }
      list.push({ x, y, z, scale: scale ?? 1, turn: turn ?? 0, tint: tint ?? 0xffffff, stretch: stretch ?? 1 });
    },
    count(kind) {
      const list = lists.get(kind);
      return list ? list.length : 0;
    },
    total() {
      let n = 0;
      for (const list of lists.values()) n += list.length;
      return n;
    },
    // Returns a group holding one InstancedMesh per kind.
    build() {
      const group = new THREE.Group();
      group.name = 'scatter';
      for (const [kind, list] of lists) {
        const factory = SCATTER_KINDS[kind];
        if (!factory) continue;
        const geometry = factory();
        const mesh = new THREE.InstancedMesh(geometry, scatterMaterial(), list.length);
        mesh.name = `scatter-${kind}`;
        for (let i = 0; i < list.length; i++) {
          const it = list[i];
          DUMMY.position.set(it.x, it.y, it.z);
          DUMMY.rotation.set(0, it.turn, 0);
          DUMMY.scale.set(it.scale, it.scale * it.stretch, it.scale);
          DUMMY.updateMatrix();
          mesh.setMatrixAt(i, DUMMY.matrix);
          mesh.setColorAt(i, TINT.set(it.tint));
        }
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        mesh.frustumCulled = false;
        group.add(mesh);
      }
      return group;
    },
  };
}
