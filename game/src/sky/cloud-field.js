// Fair-weather clouds: a few dozen low-poly puffs, instanced, drifting slowly with the wind.

import * as THREE from '../../vendor/three.module.min.js';
import { createRng } from '../core/random.js';
import { mergeParts } from '../scatter/geometry-merge.js';

function puffGeometry() {
  const parts = [];
  const lobes = [
    [0, 0, 0, 1.0],
    [0.9, -0.1, 0.2, 0.75],
    [-0.95, -0.12, -0.1, 0.7],
    [0.3, 0.35, -0.3, 0.6],
    [-0.35, 0.2, 0.4, 0.55],
    [1.6, -0.2, -0.1, 0.45],
  ];
  for (const [x, y, z, r] of lobes) {
    const g = new THREE.IcosahedronGeometry(r, 1);
    g.scale(1, 0.62, 1);
    g.translate(x, y, z);
    parts.push({ geometry: g, color: 0xffffff });
  }
  return mergeParts(parts);
}

export function createCloudField(sky, seed) {
  const rng = createRng(seed + 404);
  const count = sky.cloudCount ?? 34;
  const geometry = puffGeometry();
  const material = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9fb4c8, emissiveIntensity: 0.55, flatShading: true, fog: false });
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.name = 'clouds';
  mesh.frustumCulled = false;
  const dummy = new THREE.Object3D();
  const clouds = [];
  for (let i = 0; i < count; i++) {
    clouds.push({
      x: rng.range(-9000, 9000),
      y: rng.range(sky.cloudBase ?? 900, (sky.cloudBase ?? 900) + 500),
      z: rng.range(-9000, 9000),
      scale: rng.range(160, 380),
      turn: rng.range(0, Math.PI * 2),
    });
  }
  function place() {
    for (let i = 0; i < count; i++) {
      const c = clouds[i];
      dummy.position.set(c.x, c.y, c.z);
      dummy.rotation.set(0, c.turn, 0);
      dummy.scale.set(c.scale, c.scale * 0.55, c.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  place();
  let moved = 0;
  return {
    mesh,
    update(dt, windX, windZ) {
      moved += dt;
      if (moved < 0.5) return;
      for (const c of clouds) {
        c.x += (windX + 3) * moved;
        c.z += windZ * moved;
        if (c.x > 9000) c.x -= 18000;
        if (c.z > 9000) c.z -= 18000;
        if (c.z < -9000) c.z += 18000;
      }
      moved = 0;
      place();
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
