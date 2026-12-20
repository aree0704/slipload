// Distance detail for scattered objects. A busy kind gets two instanced meshes: the full model for
// instances within NEAR_DETAIL of the camera, and a few-triangle stand-in in the kind's own
// colour out to FAR_DETAIL; nothing is drawn beyond. The two instance lists are refilled from
// precomputed matrices whenever the camera has moved REFILL_STEP metres, without allocating, so
// the draw calls stay at two per kind.

import * as THREE from '../../vendor/three.module.min.js';

export const NEAR_DETAIL = 600;
export const FAR_DETAIL = 4200;
export const REFILL_STEP = 100;
// Kinds with fewer instances than this stay one full-detail mesh: landmarks, buildings, boats.
export const DETAIL_MIN_INSTANCES = 300;

const BOX = new THREE.Box3();
const SIZE = new THREE.Vector3();

// A stand-in built from the full model's bounds: a four-sided cone for tall shapes (trees,
// spires), a box for squat ones, coloured with the average of the model's upper colours.
export function lowDetailGeometry(full) {
  full.computeBoundingBox();
  BOX.copy(full.boundingBox);
  BOX.getSize(SIZE);
  const colors = full.attributes.color;
  const pos = full.attributes.position;
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  const cut = BOX.min.y + SIZE.y * 0.35;
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) < cut || !colors) continue;
    r += colors.getX(i);
    g += colors.getY(i);
    b += colors.getZ(i);
    n++;
  }
  const width = Math.max(SIZE.x, SIZE.z);
  // Tall shapes keep a bare trunk below the crown; squat ones become a low mound. Both are open
  // four-sided pyramids: four triangles.
  const crown = SIZE.y > width * 1.3 ? SIZE.y * 0.82 : SIZE.y;
  let low = new THREE.ConeGeometry(width * 0.5, crown, 4, 1, true);
  low.translate((BOX.min.x + BOX.max.x) / 2, BOX.max.y - crown / 2, (BOX.min.z + BOX.max.z) / 2);
  low = low.toNonIndexed();
  low.computeVertexNormals();
  const count = low.attributes.position.count;
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    out[i * 3] = n ? r / n : 0.5;
    out[i * 3 + 1] = n ? g / n : 0.5;
    out[i * 3 + 2] = n ? b / n : 0.5;
  }
  low.setAttribute('color', new THREE.BufferAttribute(out, 3));
  return low;
}

// Small objects (bushes, rocks, bales) vanish into the ground colour sooner than trees: they are
// drawn as stand-ins only out to this share of the far distance.
export const SMALL_HEIGHT = 5;
export const SMALL_FAR_SHARE = 0.5;

export function farShareFor(full) {
  full.computeBoundingBox();
  return full.boundingBox.max.y - full.boundingBox.min.y < SMALL_HEIGHT ? SMALL_FAR_SHARE : 1;
}

// kind: { xs, zs, matrices (16 per instance), colors (3 per instance), near, far }.
// Copies each instance into the near or far mesh by its distance from (x, z).
export function refillKind(kind, x, z, nearDetail, farDetail) {
  const near2 = nearDetail * nearDetail;
  const far2 = farDetail * farDetail * kind.farShare * kind.farShare;
  const nm = kind.near.instanceMatrix.array;
  const fm = kind.far.instanceMatrix.array;
  const nc = kind.near.instanceColor.array;
  const fc = kind.far.instanceColor.array;
  let n = 0;
  let f = 0;
  for (let i = 0; i < kind.xs.length; i++) {
    const dx = kind.xs[i] - x;
    const dz = kind.zs[i] - z;
    const d2 = dx * dx + dz * dz;
    if (d2 < near2) {
      for (let k = 0; k < 16; k++) nm[n * 16 + k] = kind.matrices[i * 16 + k];
      for (let k = 0; k < 3; k++) nc[n * 3 + k] = kind.colors[i * 3 + k];
      n++;
    } else if (d2 < far2) {
      for (let k = 0; k < 16; k++) fm[f * 16 + k] = kind.matrices[i * 16 + k];
      for (let k = 0; k < 3; k++) fc[f * 3 + k] = kind.colors[i * 3 + k];
      f++;
    }
  }
  kind.near.count = n;
  kind.far.count = f;
  kind.near.instanceMatrix.needsUpdate = true;
  kind.far.instanceMatrix.needsUpdate = true;
  kind.near.instanceColor.needsUpdate = true;
  kind.far.instanceColor.needsUpdate = true;
  // The near set is local, so its bounds let the frustum skip it when looking away.
  if (n > 0) kind.near.computeBoundingSphere();
  kind.near.visible = n > 0;
  kind.far.visible = f > 0;
}

// state: { kinds, lastX, lastZ, nearDetail, farDetail }. Refills when the camera has moved far
// enough since the last refill (or the distances changed).
export function updateDetail(state, camera, force) {
  const x = camera.position.x;
  const z = camera.position.z;
  const dx = x - state.lastX;
  const dz = z - state.lastZ;
  if (!force && dx * dx + dz * dz < REFILL_STEP * REFILL_STEP) return false;
  state.lastX = x;
  state.lastZ = z;
  for (let i = 0; i < state.kinds.length; i++) refillKind(state.kinds[i], x, z, state.nearDetail, state.farDetail);
  return true;
}
