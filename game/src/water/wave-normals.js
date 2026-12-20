// Differentiate a periodic height field. Both the lattice coordinates and finite
// differences wrap, so the slopes agree along every repeat of the normal map.
import * as THREE from '../../vendor/three.module.min.js';
import { hash2 } from '../core/random.js';

function octave(u, v, n) {
  const ix = Math.floor(u), iz = Math.floor(v);
  const x = u - ix, z = v - iz;
  const a = x * x * (3 - 2 * x), b = z * z * (3 - 2 * z);
  const sample = (i, j) => hash2(i % n, j % n, 19 + n);
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(sample(ix, iz), sample(ix + 1, iz), a),
    THREE.MathUtils.lerp(sample(ix, iz + 1), sample(ix + 1, iz + 1), a), b);
}

export function waveNormals() {
  const size = 128;
  const h = new Float32Array(size * size);
  const data = new Uint8Array(size * size * 4);
  const at = (x, y) => ((y + size) % size) * size + (x + size) % size;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    for (let n = 4; n <= 64; n *= 2) {
      h[at(x, y)] += octave(x * n / size, y * n / size, n) * (4 / n);
    }
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = 2.1 * (h[at(x - 1, y)] - h[at(x + 1, y)]);
    const dy = 3.5 * (h[at(x, y - 1)] - h[at(x, y + 1)]);
    const k = 127 / Math.hypot(dx, dy, 1);
    const i = at(x, y) * 4;
    data[i] = 128 + dx * k;
    data[i + 1] = 128 + dy * k;
    data[i + 2] = 128 + k;
    data[i + 3] = 255;
  }
  const map = new THREE.DataTexture(data, size, size);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}
