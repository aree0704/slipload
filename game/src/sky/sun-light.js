// The scene lights for lit meshes (aircraft, scatter): one sun and a sky/ground hemisphere fill.

import * as THREE from '../../vendor/three.module.min.js';

export function createSunLight(sky) {
  const group = new THREE.Group();
  group.name = 'lights';
  const sun = new THREE.DirectionalLight(sky.sunColor, 2.4 * sky.sunStrength);
  sun.position.fromArray(sky.sunDirection).normalize().multiplyScalar(1000);
  sun.name = 'sun';
  const fill = new THREE.HemisphereLight(sky.zenith, sky.groundBounce ?? 0x8a7a5a, 1.5 * sky.ambientStrength);
  fill.name = 'sky-fill';
  group.add(sun, fill);
  return { group, sun, fill };
}

// Distance haze for the built-in materials, matched to the haze the terrain shader applies.
export function createSceneFog(sky) {
  return new THREE.Fog(sky.haze, sky.hazeNear * 1.2, sky.hazeFar * 1.25);
}
