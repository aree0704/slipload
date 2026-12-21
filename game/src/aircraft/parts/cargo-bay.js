// Open port side and roof expose the two-tier rack. The floor and bulkhead
// share one mesh. All the braced cases and their webbing share another.
import * as THREE from '../../../vendor/three.module.min.js';
import { box, mergeParts } from '../../scatter/geometry-merge.js';
import { CG_LIMIT_SIDE, CG_LIMIT_AFT } from '../../flight/cargo-shift.js';

function strappedCase() {
  const wood = 0xffab22, frame = 0xffdf7b, webbing = 0x23334b;
  const pieces = [box(0.95, 0.94, 0.94, 0, 0, 0, 0x723809)];
  for (const sign of [-1, 1]) {
    pieces.push(box(0.02, 0.82, 0.82, 0.48 * sign, 0, 0, wood));
    pieces.push(box(0.86, 0.82, 0.02, 0, 0, 0.48 * sign, 0xdc7110));
    const brace = box(1.13, 0.105, 0.025, 0, 0, 0, frame);
    brace.geometry.rotateZ(sign * 0.74).translate(0, 0, 0.495);
    pieces.push(brace);
    const side = box(0.02, 0.10, 1.08, 0, 0, 0, frame);
    side.geometry.rotateX(0.75).translate(0.495 * sign, 0, 0);
    pieces.push(side);
    pieces.push(box(1.02, 1.01, 0.059, 0, 0, sign * 0.38, webbing));
  }
  pieces.push(box(0.92, 0.02, 0.86, 0, 0.48, 0, frame));
  return mergeParts(pieces);
}

export function buildCargoBay(spec, materials) {
  const group = new THREE.Group();
  group.name = 'freight-cutaway';
  // A baked cabin light keeps the straps visible in the shadow of the wing.
  const light = materials.bay = new THREE.MeshBasicMaterial({ vertexColors: true });
  const frame = new THREE.Mesh(mergeParts([
    box(1.94, 0.30, 3.18, 0, -0.69, 1.90, 0xe12616),
    box(1.88, 0.05, 3.1, 0, -0.55, 1.9, 0x20334c),
    box(0.08, 1.55, 3.12, 0.92, 0.16, 1.9, 0x172437),
    box(1.92, 1.53, 0.09, 0, 0.16, 0.35, 0x223449),
    box(0.06, 0.09, 3.15, -0.97, -0.52, 1.9, 0xffedbe),
    box(0.07, 0.1, 3.15, 0.91, 0.96, 1.9, 0xff4532),
    box(0.10, 1.66, 0.12, -0.94, 0.12, 0.37, 0xce2418),
    box(1.96, 0.12, 0.13, 0, 0.94, 0.37, 0xff3822),
    box(0.08, 1.5, 0.12, 0.93, 0.16, 3.42, 0xe12616),
    box(0.06, 0.07, 3.06, 0.86, 0.86, 1.9, 0xffdd75),
  ]), light);
  frame.name = 'cargo-floor';
  const cases = new THREE.InstancedMesh(strappedCase(), light, Math.max(10, spec.cargoSlots));
  cases.name = 'strapped-crates';
  cases.frustumCulled = false;
  cases.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  cases.count = 0;
  group.add(frame, cases);
  const pose = new THREE.Object3D();
  return {
    group, cases,
    update(cargo) {
      // Aircraft changes and shuttle pickups can exceed the default rack count.
      const count = cargo.crates;
      if (count > cases.instanceMatrix.count) {
        cases.dispose();
        cases.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(count * 16), 16)
          .setUsage(THREE.DynamicDrawUsage);
      }
      cases.count = count;
      const columns = Math.max(3, Math.ceil(count / 2));
      const spacing = 2.36 / columns;
      const bank = cargo.side / CG_LIMIT_SIDE, pitch = cargo.aft / CG_LIMIT_AFT;
      pose.scale.set(0.60, 0.68, spacing * 0.95);
      for (let i = 0; i < count; i++) {
        const tier = Math.floor(i / columns);
        const z = (i % columns - (columns - 1) / 2) * spacing;
        pose.position.set(cargo.side, -0.145 + tier * 0.705, 1.9 + z + pitch * 0.30);
        pose.rotation.set(pitch * 0.105, 0, -bank * (tier ? 0.14 : 0.06));
        pose.updateMatrix();
        cases.setMatrixAt(i, pose.matrix);
      }
      cases.instanceMatrix.needsUpdate = true;
    },
  };
}
