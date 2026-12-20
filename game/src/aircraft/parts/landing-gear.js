// Wheeled landing gear: tailwheel (fixed, optional spats) or tricycle (retractable) with legs,
// axles, tyres and hubs.

import * as THREE from '../../../vendor/three.module.min.js';
import { strutBetween, loftBody } from './part-shapes.js';

function wheel(radius, width, materials) {
  const g = new THREE.Group();
  const tyre = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 12), materials.tyre);
  tyre.rotation.z = Math.PI / 2;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.45, radius * 0.45, width + 0.04, 8), materials.metal);
  hub.rotation.z = Math.PI / 2;
  g.add(tyre, hub);
  g.name = 'wheel';
  return g;
}

export function buildLandingGear(blueprint, materials) {
  const gear = blueprint.gear;
  const group = new THREE.Group();
  group.name = 'landing-gear';
  const wheels = [];
  for (const side of [1, -1]) {
    const top = [gear.legTop[0] * side, gear.legTop[1], gear.legTop[2]];
    const at = [gear.wheel[0] * side, gear.wheel[1], gear.wheel[2]];
    const leg = new THREE.Mesh(strutBetween(top, [at[0] - 0.1 * side, at[1], at[2]], 0.06, 2.4), materials.trim);
    leg.name = 'main-gear-leg';
    group.add(leg);
    if (gear.type === 'tailwheel') {
      const brace = new THREE.Mesh(strutBetween([0.15 * side, gear.legTop[1] - 0.1, gear.legTop[2] + 0.5], [at[0] - 0.12 * side, at[1], at[2]], 0.035, 1.6), materials.trim);
      brace.name = 'main-gear-brace';
      group.add(brace);
    }
    const w = wheel(gear.wheelRadius, gear.wheelWidth, materials);
    w.position.set(at[0], at[1], at[2]);
    group.add(w);
    wheels.push(w);
    if (gear.spats) {
      const spat = new THREE.Mesh(
        loftBody(
          [
            { z: -gear.wheelRadius * 1.5, w: 0.1, h: 0.12, y: 0.1 },
            { z: -gear.wheelRadius * 0.6, w: gear.wheelWidth + 0.16, h: gear.wheelRadius * 1.3, y: 0.12 },
            { z: gear.wheelRadius * 0.5, w: gear.wheelWidth + 0.16, h: gear.wheelRadius * 1.2, y: 0.12 },
            { z: gear.wheelRadius * 2.0, w: 0.06, h: 0.1, y: 0.1 },
          ],
          6,
          0.8,
        ),
        materials.accent,
      );
      spat.position.set(at[0], at[1], at[2]);
      spat.name = 'wheel-spat';
      group.add(spat);
    }
  }
  if (gear.type === 'tailwheel') {
    const t = gear.tail;
    const spring = new THREE.Mesh(strutBetween([0, t[1] + 0.09, t[2] - 0.5], [0, t[1] - 0.6, t[2]], 0.035, 1.5), materials.trim);
    spring.name = 'tailwheel-spring';
    const tw = wheel(gear.tailRadius, 0.1, materials);
    tw.position.set(0, t[1] - 0.72, t[2] + 0.02);
    group.add(spring, tw);
  } else {
    const leg = new THREE.Mesh(strutBetween(gear.noseTop, gear.nose, 0.05, 1.6), materials.trim);
    leg.name = 'nose-gear-leg';
    const nw = wheel(gear.noseRadius, 0.16, materials);
    nw.position.set(gear.nose[0], gear.nose[1], gear.nose[2]);
    group.add(leg, nw);
    wheels.push(nw);
  }
  return { group, wheels };
}

// Rolls the wheels on the ground and hides retractable gear when it is up.
export function animateLandingGear(gearPart, groundSpeed, onGround, gearDown, retractable, dt) {
  if (retractable) gearPart.group.visible = gearDown;
  if (!onGround) return;
  for (const w of gearPart.wheels) w.rotation.x -= (groundSpeed / 0.4) * dt;
}
