// Entry point (first render test): builds the canyon and draws it from a fixed camera.

import * as THREE from '../vendor/three.module.min.js';
import { createRenderer, createFlightCamera, fitRenderer, drawCallCount, triangleCount } from './app/renderer-setup.js';
import { buildWorld } from './world/build-world.js';
import { canyonRegion } from './regions/canyon/canyon-region.js';
import { canyonRiverX } from './regions/canyon/canyon-heights.js';

const canvas = document.getElementById('view');
const renderer = createRenderer(canvas);
const camera = createFlightCamera();
fitRenderer(renderer, camera);
const scene = new THREE.Scene();
const t0 = performance.now();
const world = buildWorld(canyonRegion);
scene.add(world.group);
scene.fog = world.fog;
const z = 900;
camera.position.set(canyonRiverX(z), 120, z);
camera.lookAt(canyonRiverX(z - 900), 60, z - 900);
world.update(0.016, 1, camera);
renderer.render(scene, camera);
window.__shotInfo = { buildMs: Math.round(performance.now() - t0), calls: drawCallCount(renderer), tris: triangleCount(renderer), scatter: world.scatterCount };
requestAnimationFrame(() => {
  renderer.render(scene, camera);
  window.__shotReady = true;
});
