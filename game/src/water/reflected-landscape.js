// Mirror only the skyline and a low-resolution relief of the land. Reuse the
// atmospheric shader and baked colours, omitting all props and flight effects.
import * as THREE from '../../vendor/three.module.min.js';
import { CORE_HALF } from '../terrain/terrain-grid.js';

export function reflectedLandscape(grid, albedo, sky) {
  const scene = new THREE.Scene();
  const dome = new THREE.Mesh(sky.geometry, sky.material);
  dome.scale.copy(sky.scale);
  dome.frustumCulled = false;
  dome.renderOrder = 10;
  dome.onBeforeRender = (renderer, scene, camera) => dome.matrixWorld.setPosition(camera.position);
  const land = new THREE.PlaneGeometry(2 * CORE_HALF, 2 * CORE_HALF, 70, 70);
  land.rotateX(-Math.PI / 2);
  const { position, uv } = land.attributes;
  for (let i = 0; i < position.count; i++) {
    position.setY(i, grid.heightAt(position.getX(i), position.getZ(i)));
    uv.setY(i, 1 - uv.getY(i));
  }
  const surface = new THREE.MeshBasicMaterial({ map: albedo, color: 0xb5b8c4 });
  scene.add(dome, new THREE.Mesh(land, surface));
  return { scene, dispose() { land.dispose(); surface.dispose(); } };
}
