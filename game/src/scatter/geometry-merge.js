// Merges primitive geometries, each with its own flat colour, into one vertex-coloured geometry:
// how every scattered object and static landmark becomes a single draw call.

import * as THREE from '../../vendor/three.module.min.js';

const COLOR = new THREE.Color();

// parts: [{ geometry, color (0xRRGGBB), matrix? }]. Geometries are consumed.
export function mergeParts(parts) {
  let total = 0;
  const flat = [];
  for (const part of parts) {
    let g = part.geometry;
    if (g.index) {
      const ng = g.toNonIndexed();
      g.dispose();
      g = ng;
    }
    if (part.matrix) g.applyMatrix4(part.matrix);
    if (!g.attributes.normal) g.computeVertexNormals();
    flat.push({ g, color: part.color });
    total += g.attributes.position.count;
  }
  const positions = new Float32Array(total * 3);
  const normals = new Float32Array(total * 3);
  const colors = new Float32Array(total * 3);
  let offset = 0;
  for (const { g, color } of flat) {
    const count = g.attributes.position.count;
    positions.set(g.attributes.position.array.subarray(0, count * 3), offset * 3);
    normals.set(g.attributes.normal.array.subarray(0, count * 3), offset * 3);
    COLOR.set(color);
    for (let i = 0; i < count; i++) {
      colors[(offset + i) * 3] = COLOR.r;
      colors[(offset + i) * 3 + 1] = COLOR.g;
      colors[(offset + i) * 3 + 2] = COLOR.b;
    }
    offset += count;
    g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  merged.computeBoundingSphere();
  return merged;
}

export function box(w, h, d, x, y, z, color) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return { geometry: g, color };
}

export function cone(radius, height, sides, x, y, z, color, open) {
  const g = new THREE.ConeGeometry(radius, height, sides, 1, !!open);
  g.translate(x, y + height / 2, z);
  return { geometry: g, color };
}

export function cylinder(rTop, rBottom, height, sides, x, y, z, color, open) {
  const g = new THREE.CylinderGeometry(rTop, rBottom, height, sides, 1, !!open);
  g.translate(x, y + height / 2, z);
  return { geometry: g, color };
}

export function blob(radius, detail, sx, sy, sz, x, y, z, color) {
  const g = new THREE.IcosahedronGeometry(radius, detail);
  g.scale(sx, sy, sz);
  g.translate(x, y, z);
  return { geometry: g, color };
}

// A gabled roof prism spanning w (x) by d (z), ridge along z.
export function roof(w, h, d, x, y, z, color) {
  const a = w / 2;
  const b = d / 2;
  // Two slopes, two gable triangles and the underside, wound outward.
  const v = [
    -a, 0, b, a, 0, b, 0, h, b,
    a, 0, -b, -a, 0, -b, 0, h, -b,
    a, 0, b, a, 0, -b, 0, h, -b,
    a, 0, b, 0, h, -b, 0, h, b,
    -a, 0, -b, -a, 0, b, 0, h, b,
    -a, 0, -b, 0, h, b, 0, h, -b,
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3));
  g.computeVertexNormals();
  g.translate(x, y, z);
  return { geometry: g, color };
}

let sharedMaterial = null;
// One lit, flat-shaded, vertex-coloured material for all scatter.
export function scatterMaterial() {
  if (!sharedMaterial) sharedMaterial = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  return sharedMaterial;
}
