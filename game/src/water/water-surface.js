// The water plane of a region: one large quad at the water level, shaded by the depth texture.

import * as THREE from '../../vendor/three.module.min.js';
import { bakeDepthTexture } from './depth-texture.js';
import { Water } from '../../vendor/three-addons/objects/Water.js';
import { waveNormals } from './wave-normals.js';
import { reflectedLandscape } from './reflected-landscape.js';
import { shadeWater } from './water-material.js';

export function createWaterSurface(region, grid, albedo, sky) {
  const depthTexture = bakeDepthTexture(grid, region.waterLevel);
  const normals = waveNormals();
  const reflected = reflectedLandscape(grid, albedo, sky);
  const geometry = new THREE.PlaneGeometry(26000, 26000, 1, 1);
  const mesh = new Water(geometry, {
    textureWidth: 256, textureHeight: 128, waterNormals: normals,
    sunDirection: new THREE.Vector3().fromArray(region.sky.sunDirection).normalize(),
    sunColor: region.sky.sunColor, waterColor: region.water.mid, distortionScale: 2.8,
  });
  mesh.rotation.x = -Math.PI / 2;
  const { material } = mesh;
  shadeWater(material, region, depthTexture);
  const mirror = mesh.onBeforeRender;
  mesh.onBeforeRender = (renderer, scene, camera) => mirror.call(mesh, renderer, reflected.scene, camera);
  mesh.position.y = region.waterLevel;
  mesh.name = `water-${region.id}`;
  mesh.frustumCulled = false;
  return {
    mesh,
    material,
    update(time) {
      material.uniforms.time.value = time;
    },
    dispose() {
      geometry.dispose();
      material.uniforms.mirrorSampler.value.renderTarget?.dispose();
      reflected.dispose();
      normals.dispose();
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
