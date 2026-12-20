// Cockpit scene: sortie 17, the pilot's seat on short final to Velden Meadow in Hollin Valley. The autopilot
// tracks the extended centreline down the 3.5 degree slope at approach speed.

import { stripPoint } from '../terrain/airstrip-flatten.js';
import { stripCoordinates } from '../flight/landing-score.js';

export const cockpitFinalScene = {
  missionId: 'velden-final',
  airframeId: 'dunlin',
  camera: 'cockpit',
  steps: 2200,
  autopilot: { cruiseSpeed: 36, maxBank: 0.35, minAgl: 0 },
  drive(session, pilot) {
    const strip = session.rule.strip;
    const state = session.state;
    const c = stripCoordinates(strip, state.pos.x, state.pos.z);
    // A point 450 m further along the centreline, on the slope to the touchdown zone.
    const along = Math.min(c.along + 450, -strip.length / 2 + 120);
    const p = stripPoint(strip, along, 0);
    const toTouch = -strip.length / 2 + 120 - along;
    const y = strip.elevation + state.spec.gearHeight + Math.tan((3 * Math.PI) / 180) * Math.max(toTouch, 0);
    pilot.steer(state, { x: p.x, y, z: p.z, speed: 38 }, session.controls, 1 / 60, null);
  },
  info(session) {
    const c = stripCoordinates(session.rule.strip, session.state.pos.x, session.state.pos.z);
    return { along: Math.round(c.along), across: Math.round(c.across), agl: Math.round(session.state.agl), papi: session.rule.papi };
  },
};
