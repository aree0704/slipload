// Builds the single terrain mesh of a region from its height grid, with a per-vertex tint
// for the skirt beyond the baked colour texture.

import * as THREE from '../../vendor/three.module.min.js';

export function buildTerrainGeometry(grid, region) {
  const n = grid.points;
  const positions = new Float32Array(n * n * 3);
  const tints = new Float32Array(n * n * 3);
  const rgb = [0, 0, 0];
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const k = j * n + i;
      const x = grid.axis[i];
      const z = grid.axis[j];
      const h = grid.heights[k];
      positions[k * 3] = x;
      positions[k * 3 + 1] = h;
      positions[k * 3 + 2] = z;
      region.paint(x, z, h, grid.flatnessAt(x, z), rgb);
      tints[k * 3] = rgb[0];
      tints[k * 3 + 1] = rgb[1];
      tints[k * 3 + 2] = rgb[2];
    }
  }
  const cells = grid.cells;
  const indices = new Uint32Array(cells * cells * 6);
  let p = 0;
  for (let j = 0; j < cells; j++) {
    for (let i = 0; i < cells; i++) {
      const a = j * n + i;
      const b = a + 1;
      const c = a + n;
      const d = c + 1;
      // Alternate the diagonal so facets do not line up in stripes.
      if ((i + j) & 1) {
        indices[p++] = a; indices[p++] = c; indices[p++] = b;
        indices[p++] = b; indices[p++] = c; indices[p++] = d;
      } else {
        indices[p++] = a; indices[p++] = c; indices[p++] = d;
        indices[p++] = a; indices[p++] = d; indices[p++] = b;
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aTint', new THREE.BufferAttribute(tints, 3));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export function buildTerrainMesh(grid, region, material) {
  const mesh = new THREE.Mesh(buildTerrainGeometry(grid, region), material);
  mesh.name = `terrain-${region.id}`;
  mesh.frustumCulled = false;
  mesh.matrixAutoUpdate = false;
  return mesh;
}
