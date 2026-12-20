// Marks on the ground and in the air that show where the job is: drop-zone bullseyes, a beam
// of light over each one, survey boxes and lane poles. All instanced, all unlit and bright.

import * as THREE from '../../vendor/three.module.min.js';

const DUMMY = new THREE.Object3D();
const TINT = new THREE.Color();
const MAX_MARKS = 40;

function bullseyeGeometry() {
  const outer = new THREE.RingGeometry(0.82, 1, 28);
  const inner = new THREE.RingGeometry(0.38, 0.5, 20);
  const dot = new THREE.CircleGeometry(0.12, 12);
  const merged = new THREE.BufferGeometry();
  const parts = [outer, inner, dot].map((g) => g.toNonIndexed());
  let n = 0;
  for (const g of parts) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3);
  let o = 0;
  for (const g of parts) {
    pos.set(g.attributes.position.array, o);
    o += g.attributes.position.count * 3;
  }
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.rotateX(-Math.PI / 2);
  return merged;
}

export function createGroundMarkers() {
  const flatMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92, depthWrite: false, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
  const beamMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const bullseyes = new THREE.InstancedMesh(bullseyeGeometry(), flatMaterial, MAX_MARKS);
  const beamGeometry = new THREE.CylinderGeometry(0.5, 1, 1, 10, 1, true);
  beamGeometry.translate(0, 0.5, 0);
  const beams = new THREE.InstancedMesh(beamGeometry, beamMaterial, MAX_MARKS);
  bullseyes.name = 'drop-zone-bullseyes';
  beams.name = 'marker-beams';
  bullseyes.frustumCulled = false;
  beams.frustumCulled = false;
  bullseyes.renderOrder = 3;
  beams.renderOrder = 7;
  const group = new THREE.Group();
  group.name = 'ground-markers';
  group.add(bullseyes, beams);
  bullseyes.count = 0;
  beams.count = 0;
  return {
    group,
    // marks: [{ x, y, z, radius, color (0xRRGGBB), beam (height or 0), hidden }]
    set(marks, time) {
      let n = 0;
      let b = 0;
      for (const m of marks) {
        if (m.hidden || n >= MAX_MARKS) continue;
        const pulse = 1 + 0.05 * Math.sin(time * 4 + n);
        DUMMY.position.set(m.x, m.y + 0.6, m.z);
        DUMMY.rotation.set(0, 0, 0);
        DUMMY.scale.set(m.radius * pulse, 1, m.radius * pulse);
        DUMMY.updateMatrix();
        bullseyes.setMatrixAt(n, DUMMY.matrix);
        bullseyes.setColorAt(n, TINT.set(m.color));
        n++;
        if (m.beam) {
          DUMMY.scale.set(m.radius * 0.28, m.beam, m.radius * 0.28);
          DUMMY.updateMatrix();
          beams.setMatrixAt(b, DUMMY.matrix);
          beams.setColorAt(b, TINT.set(m.color));
          b++;
        }
      }
      bullseyes.count = n;
      beams.count = b;
      bullseyes.instanceMatrix.needsUpdate = true;
      beams.instanceMatrix.needsUpdate = true;
      if (bullseyes.instanceColor) bullseyes.instanceColor.needsUpdate = true;
      if (beams.instanceColor) beams.instanceColor.needsUpdate = true;
    },
    dispose() {
      flatMaterial.dispose();
      beamMaterial.dispose();
      bullseyes.geometry.dispose();
      beamGeometry.dispose();
    },
  };
}
