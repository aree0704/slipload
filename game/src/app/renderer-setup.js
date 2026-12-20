// Creates the WebGL renderer and the two cameras, capped at 1.5x pixel ratio for mid-range GPUs.

import * as THREE from '../../vendor/three.module.min.js';

export const MAX_PIXEL_RATIO = 1.5;
// Past this many CSS pixels wide the window already has plenty of real pixels: render 1:1.
export const WIDE_WINDOW = 1600;

export function pixelRatioFor(cssWidth) {
  const device = window.devicePixelRatio || 1;
  return cssWidth > WIDE_WINDOW ? 1 : Math.min(device, MAX_PIXEL_RATIO);
}

export function createRenderer(canvas, fx) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !fx, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setClearColor(0xbfe2f7, 1);
  renderer.info.autoReset = false;
  return renderer;
}

export function createFlightCamera() {
  const camera = new THREE.PerspectiveCamera(58, 16 / 9, 1.5, 15000);
  camera.name = 'flight-camera';
  return camera;
}

// Fits the renderer and camera to the window; returns the CSS size used.
export function fitRenderer(renderer, camera) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setPixelRatio(pixelRatioFor(width));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  return { width, height };
}

export function drawCallCount(renderer) {
  return renderer.info.render.calls;
}

export function triangleCount(renderer) {
  return renderer.info.render.triangles;
}
