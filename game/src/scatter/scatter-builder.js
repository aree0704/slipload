// Collects scattered objects by kind and turns them into instanced meshes: busy kinds get a near
// model and a far stand-in whose instance lists follow the camera (see scatter-detail.js), sparse
// kinds one full mesh. The returned group's updateDetail(camera) keeps the lists current.

import * as THREE from '../../vendor/three.module.min.js';
import { scatterMaterial } from './geometry-merge.js';
import { SCATTER_KINDS } from './scatter-kinds.js';
import { lowDetailGeometry, farShareFor, updateDetail, DETAIL_MIN_INSTANCES, NEAR_DETAIL, FAR_DETAIL } from './scatter-detail.js';

const DUMMY = new THREE.Object3D();
const TINT = new THREE.Color();

function placeInstance(it) {
  DUMMY.position.set(it.x, it.y, it.z);
  DUMMY.rotation.set(0, it.turn, 0);
  DUMMY.scale.set(it.scale, it.scale * it.stretch, it.scale);
  DUMMY.updateMatrix();
  return DUMMY.matrix;
}

function fullMesh(geometry, material, list, name) {
  const mesh = new THREE.InstancedMesh(geometry, material, list.length);
  mesh.name = name;
  for (let i = 0; i < list.length; i++) {
    mesh.setMatrixAt(i, placeInstance(list[i]));
    mesh.setColorAt(i, TINT.set(list[i].tint));
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}

// A near/far pair sharing one table of matrices and colours for every instance of the kind.
function detailKind(geometry, material, list, name) {
  const count = list.length;
  const kind = { xs: new Float32Array(count), zs: new Float32Array(count), matrices: new Float32Array(count * 16), colors: new Float32Array(count * 3) };
  for (let i = 0; i < count; i++) {
    const it = list[i];
    kind.xs[i] = it.x;
    kind.zs[i] = it.z;
    placeInstance(it).toArray(kind.matrices, i * 16);
    TINT.set(it.tint).toArray(kind.colors, i * 3);
  }
  kind.farShare = farShareFor(geometry);
  kind.near = new THREE.InstancedMesh(geometry, material, count);
  kind.far = new THREE.InstancedMesh(lowDetailGeometry(geometry), material, count);
  kind.near.name = name;
  kind.far.name = `${name}-far`;
  for (const mesh of [kind.near, kind.far]) {
    mesh.setColorAt(0, TINT.set(0xffffff));
    mesh.count = 0;
  }
  // The far set spans the view, so it is never culled as a whole.
  kind.far.frustumCulled = false;
  return kind;
}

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
    forEachPlacement(visit) {
      for (const [kind, list] of lists) for (const item of list) visit(kind, item);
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
    build() {
      const group = new THREE.Group();
      group.name = 'scatter';
      const material = scatterMaterial();
      const state = { kinds: [], lastX: 1e9, lastZ: 1e9, nearDetail: NEAR_DETAIL, farDetail: FAR_DETAIL };
      for (const [name, list] of lists) {
        const factory = SCATTER_KINDS[name];
        if (!factory) continue;
        const geometry = factory();
        if (list.length < DETAIL_MIN_INSTANCES) {
          group.add(fullMesh(geometry, material, list, `scatter-${name}`));
          continue;
        }
        const kind = detailKind(geometry, material, list, `scatter-${name}`);
        state.kinds.push(kind);
        group.add(kind.near, kind.far);
      }
      group.userData.detail = state;
      group.updateDetail = function update(camera) {
        return updateDetail(state, camera, false);
      };
      // Change the detail distances (shot mode uses this); applies at once.
      group.setDetailDistances = function setDetailDistances(nearDetail, farDetail, camera) {
        state.nearDetail = nearDetail;
        state.farDetail = farDetail;
        if (camera) updateDetail(state, camera, true);
      };
      return group;
    },
  };
}
