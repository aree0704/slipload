// Camera rig: owns the chase and cockpit cameras, switches between them and tells the aircraft
// model which parts to show for the current view.

import { createChaseCamera } from './chase-camera.js';
import { createCockpitCamera } from './cockpit-camera.js';

export function createCameraRig(camera, aircraft) {
  const chase = createChaseCamera(camera);
  const cockpit = createCockpitCamera(camera, aircraft);
  let active = chase;
  aircraft.setCockpitView(false);
  return {
    get mode() {
      return active.name;
    },
    isCockpit() {
      return active === cockpit;
    },
    setMode(mode) {
      active = mode === 'cockpit' ? cockpit : chase;
      aircraft.setCockpitView(active === cockpit);
      active.reset();
    },
    toggle() {
      this.setMode(active === chase ? 'cockpit' : 'chase');
      return active.name;
    },
    // Mouse free-look in the cockpit, in radians.
    look(yaw, pitch) {
      cockpit.lookYaw = Math.max(-1.2, Math.min(1.2, yaw));
      cockpit.lookPitch = Math.max(-0.5, Math.min(0.5, pitch));
    },
    update(state, dt, env) {
      active.update(state, dt, env);
    },
    snap() {
      active.reset();
    },
  };
}
