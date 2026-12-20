// Shape helpers every aircraft part is built from: a loft through cross-section rings, a tapered
// wing panel with an airfoil-like section, and a strut between two points.

import * as THREE from '../../../vendor/three.module.min.js';

// Joins rings (arrays of equal length of [x, y, z]) into a closed, capped solid.
export function loftRings(rings) {
  const sides = rings[0].length;
  const verts = [];
  function push(p) {
    verts.push(p[0], p[1], p[2]);
  }
  for (let i = 0; i < rings.length - 1; i++) {
    const a = rings[i];
    const b = rings[i + 1];
    for (let k = 0; k < sides; k++) {
      const k1 = (k + 1) % sides;
      push(a[k]); push(b[k]); push(b[k1]);
      push(a[k]); push(b[k1]); push(a[k1]);
    }
  }
  for (const [ring, flip] of [[rings[0], true], [rings[rings.length - 1], false]]) {
    const c = [0, 0, 0];
    for (const p of ring) {
      c[0] += p[0] / sides; c[1] += p[1] / sides; c[2] += p[2] / sides;
    }
    for (let k = 0; k < sides; k++) {
      const k1 = (k + 1) % sides;
      if (flip) { push(c); push(ring[k1]); push(ring[k]); }
      else { push(c); push(ring[k]); push(ring[k1]); }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));
  geometry.computeVertexNormals();
  return geometry;
}

// A fuselage-like body: sections {z, w, h, y} from nose to tail, each a rounded box outline.
export function loftBody(sections, sides, squareness) {
  const n = sides || 8;
  const e = squareness ?? 0.7;
  const rings = sections.map((s) => {
    const ring = [];
    for (let k = 0; k < n; k++) {
      const a = ((k + 0.5) / n) * Math.PI * 2;
      const c = Math.cos(a);
      const sn = Math.sin(a);
      const x = Math.sign(c) * Math.pow(Math.abs(c), e) * (s.w / 2);
      const y = Math.sign(sn) * Math.pow(Math.abs(sn), e) * (s.h / 2) + (s.y || 0);
      ring.push([x + (s.x || 0), y, s.z]);
    }
    return ring;
  });
  return loftRings(rings);
}

function airfoilRing(x, y, zLead, chord, thickness) {
  return [
    [x, y, zLead],
    [x, y + thickness * 0.55, zLead + chord * 0.22],
    [x, y + thickness * 0.35, zLead + chord * 0.7],
    [x, y, zLead + chord],
    [x, y - thickness * 0.3, zLead + chord * 0.7],
    [x, y - thickness * 0.45, zLead + chord * 0.22],
  ];
}

// One wing panel from root (x = 0) to tip (x = span) toward +X; mirror it for the left side.
export function wingPanel(p) {
  const steps = p.steps || 2;
  const rings = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const chord = p.rootChord + (p.tipChord - p.rootChord) * t;
    const thickness = (p.thickness || 0.2) * (1 - 0.45 * t);
    const x = p.span * t;
    const y = Math.tan(((p.dihedralDeg || 0) * Math.PI) / 180) * x;
    const zLead = (p.sweep || 0) * t + (p.rootChord - chord) * (p.taperBias ?? 0.3);
    rings.push(airfoilRing(x, y, zLead, chord, thickness));
  }
  return loftRings(rings);
}

// A vertical surface (fin) rising from y = 0 to `height`, chord along z.
export function finPanel(p) {
  const g = wingPanel({ span: p.height, rootChord: p.rootChord, tipChord: p.tipChord, thickness: p.thickness || 0.14, sweep: p.sweep || 0.5, taperBias: 0 });
  g.rotateZ(Math.PI / 2);
  return g;
}

// A thin rod between two points [x, y, z].
export function strutBetween(a, b, thickness, flatten) {
  const from = new THREE.Vector3().fromArray(a);
  const to = new THREE.Vector3().fromArray(b);
  const length = from.distanceTo(to);
  const g = new THREE.CylinderGeometry(thickness, thickness, length, 5, 1);
  g.scale(1, 1, flatten || 2.2);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  g.applyQuaternion(q);
  const mid = from.add(to).multiplyScalar(0.5);
  g.translate(mid.x, mid.y, mid.z);
  return g;
}

export function mirrorX(geometry) {
  const g = geometry.clone();
  g.scale(-1, 1, 1);
  return g;
}
