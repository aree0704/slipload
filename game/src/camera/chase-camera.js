// Chase camera: sits behind and above the aircraft, follows its heading smoothly, keeps the
// horizon nearly level and never dips under the terrain. It leads the look point ahead so the
// aircraft rides in the lower centre and the next target stays in view.

import * as THREE from '../../vendor/three.module.min.js';
import { damp } from '../core/math-utils.js';

const FWD = new THREE.Vector3();
const UP = new THREE.Vector3();
const WANT = new THREE.Vector3();
const LOOK = new THREE.Vector3();
const WORLD_UP = new THREE.Vector3(0, 1, 0);

export function createChaseCamera(camera) {
  const position = new THREE.Vector3();
  const lookAt = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  let started = false;
  return {
    name: 'chase',
    fov: 58,
    distance: 19,
    height: 4.6,
    lookDrop: -2.6,
    reset() {
      started = false;
    },
    update(state, dt, env) {
      FWD.set(0, 0, -1).applyQuaternion(state.quat);
      UP.set(0, 1, 0).applyQuaternion(state.quat);
      // Flatten the pitch a little so climbs and dives do not swing the view wildly.
      FWD.y *= 0.55;
      FWD.normalize();
      const span = state.spec.wingSpan / 11;
      WANT.copy(state.pos).addScaledVector(FWD, -this.distance * span);
      WANT.y += this.height * span;
      LOOK.copy(state.pos).addScaledVector(FWD, 26);
      // Looking a little below the aircraft's level puts it in the lower centre, above the panel.
      LOOK.y += this.lookDrop * span;
      if (!started) {
        position.copy(WANT);
        lookAt.copy(LOOK);
        up.copy(WORLD_UP);
        started = true;
      } else {
        const k = 1 - Math.exp(-7 * dt);
        position.lerp(WANT, k);
        lookAt.lerp(LOOK, 1 - Math.exp(-10 * dt));
      }
      if (env) {
        const floor = Math.max(env.heightAt(position.x, position.z), env.waterLevel ?? -1e9) + 1.8;
        if (position.y < floor) position.y = floor;
      }
      // A touch of bank in the horizon so turns read, never enough to disorient.
      WANT.copy(WORLD_UP).lerp(UP, 0.16).normalize();
      up.x = damp(up.x, WANT.x, 5, dt);
      up.y = damp(up.y, WANT.y, 5, dt);
      up.z = damp(up.z, WANT.z, 5, dt);
      camera.position.copy(position);
      camera.up.copy(up).normalize();
      camera.lookAt(lookAt);
      if (camera.fov !== this.fov) {
        camera.fov = this.fov;
        camera.near = 1.5;
        camera.updateProjectionMatrix();
      }
    },
  };
}
