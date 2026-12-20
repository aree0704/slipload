// Bakes water depth over the core into a texture, so the water shader can shade shallows pale,
// deep water dark and put foam where water meets land.

import * as THREE from '../../vendor/three.module.min.js';
import { CORE_HALF } from '../terrain/terrain-grid.js';

export const DEPTH_SIZE = 512;
export const DEPTH_RANGE = 48;

// Red channel: depth below the water level, 0 at the shore to 255 at DEPTH_RANGE metres or more.
// Green channel: height of dry land above the water over 0..DEPTH_RANGE, for the shore foam fade.
export function bakeDepthTexture(grid, waterLevel) {
  const n = DEPTH_SIZE;
  const data = new Uint8Array(n * n * 4);
  const span = CORE_HALF * 2;
  for (let j = 0; j < n; j++) {
    const z = -CORE_HALF + ((j + 0.5) / n) * span;
    for (let i = 0; i < n; i++) {
      const x = -CORE_HALF + ((i + 0.5) / n) * span;
      const h = grid.heightAt(x, z);
      const depth = waterLevel - h;
      const k = (j * n + i) * 4;
      data[k] = Math.max(0, Math.min(255, Math.round((depth / DEPTH_RANGE) * 255)));
      data[k + 1] = Math.max(0, Math.min(255, Math.round((-depth / DEPTH_RANGE) * 255)));
      data[k + 2] = 0;
      data[k + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, n, n, THREE.RGBAFormat, THREE.UnsignedByteType);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}
