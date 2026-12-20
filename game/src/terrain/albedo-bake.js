// Bakes the region's ground colours into one texture over the core, so fields, sand bands,
// roads and river banks stay crisp between the 30 m terrain vertices.

import * as THREE from '../../vendor/three.module.min.js';
import { CORE_HALF } from './terrain-grid.js';

export const ALBEDO_SIZE = 1024;

function toByte(v) {
  return v <= 0 ? 0 : v >= 1 ? 255 : Math.round(v * 255);
}

// Paints every texel with the region's paint function; returns the texture and its raw bytes.
export function bakeAlbedo(region, grid, size) {
  const n = size || ALBEDO_SIZE;
  const data = new Uint8Array(n * n * 4);
  const rgb = [0, 0, 0];
  const span = CORE_HALF * 2;
  for (let j = 0; j < n; j++) {
    const z = -CORE_HALF + ((j + 0.5) / n) * span;
    for (let i = 0; i < n; i++) {
      const x = -CORE_HALF + ((i + 0.5) / n) * span;
      const h = grid.heightAt(x, z);
      const flat = grid.flatnessAt(x, z);
      region.paint(x, z, h, flat, rgb);
      const k = (j * n + i) * 4;
      data[k] = toByte(rgb[0]);
      data[k + 1] = toByte(rgb[1]);
      data[k + 2] = toByte(rgb[2]);
      data[k + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, n, n, THREE.RGBAFormat, THREE.UnsignedByteType);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return { texture, data, size: n };
}

// Reads the baked colour at a world position as a CSS colour: the minimap and thumbnails use it.
export function albedoCss(bake, x, z) {
  const n = bake.size;
  const i = Math.max(0, Math.min(n - 1, Math.floor(((x + CORE_HALF) / (CORE_HALF * 2)) * n)));
  const j = Math.max(0, Math.min(n - 1, Math.floor(((z + CORE_HALF) / (CORE_HALF * 2)) * n)));
  const k = (j * n + i) * 4;
  return `rgb(${bake.data[k]},${bake.data[k + 1]},${bake.data[k + 2]})`;
}
