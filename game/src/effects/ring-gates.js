// Target rings: thick striped hoops that glow against any terrain. The next gate is bright
// magenta and white with a pulsing halo; later gates are pale; passed gates turn green and fade.

import * as THREE from '../../vendor/three.module.min.js';

const SEGMENTS = 32;
const TUBE_SIDES = 8;

function stripedTorus(radius, tube) {
  const g = new THREE.TorusGeometry(radius, tube, TUBE_SIDES, SEGMENTS).toNonIndexed();
  const count = g.attributes.position.count;
  const colors = new Float32Array(count * 3);
  const pos = g.attributes.position;
  for (let i = 0; i < count; i += 3) {
    // Stripe by angle around the ring, taken at the triangle centre.
    const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
    const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    const angle = Math.atan2(cy, cx) + Math.PI;
    const stripe = Math.floor((angle / (Math.PI * 2)) * 16) % 2;
    // The instance colour multiplies these: 1 keeps the gate colour, the boosted stripe turns near white.
    for (let k = 0; k < 3; k++) {
      colors[(i + k) * 3] = 1;
      colors[(i + k) * 3 + 1] = stripe ? 0.12 : 6.2;
      colors[(i + k) * 3 + 2] = stripe ? 1 : 1.55;
    }
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

function haloTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const g = canvas.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 34, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.42, 'rgba(255,255,255,0)');
  grad.addColorStop(0.62, 'rgba(255,255,255,0.85)');
  grad.addColorStop(0.8, 'rgba(255,255,255,0.25)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

const NEXT = new THREE.Color(1.58, 0.24, 0.70);
const LATER = new THREE.Color(0.85, 0.38, 0.12);
const DONE = new THREE.Color(0.3, 0.95, 0.5);

// gates: [{ x, y, z, radius, heading }]. Returns the group and a per-frame update.
export function createRingGates(gates) {
  const group = new THREE.Group();
  group.name = 'ring-gates';
  const radius = gates.length ? gates[0].radius : 26;
  const torus = stripedTorus(radius, radius * 0.113);
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  const mesh = new THREE.InstancedMesh(torus, material, Math.max(1, gates.length));
  mesh.name = 'ring-hoops';
  mesh.frustumCulled = false;
  const haloMaterial = new THREE.MeshBasicMaterial({ map: haloTexture(), color: 0xff4fb0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(radius * 3.3, radius * 3.3), haloMaterial);
  halo.name = 'ring-halo';
  halo.renderOrder = 7;
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  group.add(mesh, halo);

  function place(i, scale) {
    const gate = gates[i];
    dummy.position.set(gate.x, gate.y, gate.z);
    dummy.rotation.set(0, (-gate.heading * Math.PI) / 180, 0);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  for (let i = 0; i < gates.length; i++) {
    place(i, 1);
    mesh.setColorAt(i, LATER);
  }
  return {
    group,
    // current: index of the next gate; passedFlags: which gates were flown through.
    update(current, time, passedFlags) {
      for (let i = 0; i < gates.length; i++) {
        if (i < current) {
          place(i, passedFlags && passedFlags[i] ? 0.82 : 0.001);
          mesh.setColorAt(i, DONE);
        } else if (i === current) {
          place(i, 1 + 0.03 * Math.sin(time * 5));
          color.copy(NEXT).multiplyScalar(0.92 + 0.08 * Math.sin(time * 7));
          mesh.setColorAt(i, color);
        } else {
          place(i, 0.9);
          mesh.setColorAt(i, LATER);
        }
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      const gate = gates[Math.min(current, gates.length - 1)];
      halo.visible = current < gates.length;
      if (gate) {
        halo.position.set(gate.x, gate.y, gate.z);
        halo.rotation.set(0, (-gate.heading * Math.PI) / 180, 0);
        haloMaterial.opacity = 0.4 + 0.22 * Math.sin(time * 5);
      }
    },
    dispose() {
      torus.dispose();
      material.dispose();
      haloMaterial.map.dispose();
      haloMaterial.dispose();
      halo.geometry.dispose();
    },
  };
}
