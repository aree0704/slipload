// The water plane of a region: one large quad at the water level, shaded by the depth texture.

import * as THREE from '../../vendor/three.module.min.js';
import { bakeDepthTexture } from './depth-texture.js';
import { createWaterMaterial } from './water-material.js';

export function createWaterSurface(region, grid) {
  const depthTexture = bakeDepthTexture(grid, region.waterLevel);
  const material = createWaterMaterial(region, depthTexture);
  const geometry = new THREE.PlaneGeometry(26000, 26000, 1, 1);
  geometry.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = region.waterLevel;
  mesh.name = `water-${region.id}`;
  mesh.frustumCulled = false;
  return {
    mesh,
    material,
    update(time) {
      material.uniforms.uTime.value = time;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      depthTexture.dispose();
    },
  };
}

// True where the terrain lies under the water level: the surface query and scatter rules ask.
export function isWaterAt(grid, waterLevel, x, z) {
  return grid.heightAt(x, z) < waterLevel - 0.3;
}

export function waterDepthAt(grid, waterLevel, x, z) {
  return waterLevel - grid.heightAt(x, z);
}
