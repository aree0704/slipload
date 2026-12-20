// Cockpit camera: the pilot's eye inside the airframe, locked to its attitude, with a small
// free-look from the mouse and a slight downward tilt so the runway shows over the hood.

import * as THREE from '../../vendor/three.module.min.js';

const EYE = new THREE.Vector3();
const LOOK = new THREE.Quaternion();
const EULER = new THREE.Euler();

export function createCockpitCamera(camera, aircraft) {
  return {
    name: 'cockpit',
    fov: 66,
    lookYaw: 0,
    lookPitch: 0,
    reset() {
      this.lookYaw = 0;
      this.lookPitch = 0;
    },
    update(state) {
      EYE.copy(aircraft.eye).applyQuaternion(state.quat).add(state.pos);
      camera.position.copy(EYE);
      EULER.set(-0.06 + this.lookPitch, this.lookYaw, 0, 'YXZ');
      LOOK.setFromEuler(EULER);
      camera.quaternion.copy(state.quat).multiply(LOOK);
      if (camera.fov !== this.fov) {
        camera.fov = this.fov;
        camera.near = 0.25;
        camera.updateProjectionMatrix();
      }
    },
  };
}
