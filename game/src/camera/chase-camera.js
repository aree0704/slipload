// Damp the orbit, not the aircraft's translation. A faster plane should stay the same
// size in the frame. Ease toward the centreline for steep banks and the landing flare.
import * as THREE from '../../vendor/three.module.min.js';
import { damp } from '../core/math-utils.js';

function floorAt(env, x, z) {
  return Math.max(env.heightAt(x, z), env.waterLevel ?? -1e9);
}

export function createChaseCamera(camera) {
  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const offset = new THREE.Vector3();
  const target = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const up = new THREE.Vector3();
  let started = false;
  let angle = 0;
  return {
    name: 'chase',
    reset() { started = false; },
    update(state, dt, env) {
      const k = started ? 1 - Math.exp(-8 * dt) : 1;
      const { pos, quat } = state;

      const low = env ? THREE.MathUtils.smoothstep(pos.y - floorAt(env, pos.x, pos.z), 3, 35) : 1;
      const bank = THREE.MathUtils.smoothstep(Math.abs(state.bank), 0.35, 1.1);
      const orbit = (state.spec.id === 'dunlin' ? -0.46 : -0.38) * (1 - 0.45 * bank) * (0.35 + 0.65 * low);
      angle = started ? damp(angle, orbit, 3, dt) : orbit;
      forward.set(0, 0, -1).applyQuaternion(quat);
      forward.y *= 0.55;
      forward.normalize();
      right.set(-forward.z, 0, forward.x).normalize();
      const span = state.spec.wingSpan;
      const distance = span * (1.20 + bank * 0.34);
      target.copy(forward).multiplyScalar(-distance * Math.cos(angle))
        .addScaledVector(right, distance * Math.sin(angle));
      target.y += span * 0.344;
      offset.lerp(target, k);
      camera.position.copy(pos).add(offset);
      if (env) camera.position.y = Math.max(camera.position.y, floorAt(env, camera.position.x, camera.position.z) + 1.8);
      // Look between the nose and the flight path. Blend out lateral lead near the ground.
      target.copy(forward).addScaledVector(right, -angle * 0.814);
      target.y -= 0.195 + 0.065 * THREE.MathUtils.smoothstep(Math.abs(state.bank), 0.1, 0.38);
      direction.lerp(target, k);
      target.copy(camera.position).add(direction);
      up.set(0, 1, 0).applyQuaternion(quat).multiplyScalar(0.14);
      up.y += 0.86;
      camera.up.lerp(up, k).normalize();
      camera.lookAt(target);
      const fov = THREE.MathUtils.radToDeg(2 * Math.atan(0.60 * Math.max(1, 1.778 / camera.aspect)));
      if (camera.fov !== fov) {
        camera.fov = fov;
        camera.near = 0.8;
        camera.updateProjectionMatrix();
      }
      started = true;
    },
  };
}
