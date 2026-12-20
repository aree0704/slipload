// The effects stage of a sortie: owns the particle pools, popups, markers, dropped objects and
// the aircraft shadow, and runs the standing effects (dust on the roll, engine smoke, crash burst).

import * as THREE from '../../vendor/three.module.min.js';
import { createParticlePool } from './particle-pool.js';
import { createScorePopups } from './score-popups.js';
import { createGroundMarkers } from './ground-markers.js';
import { createFallingObjects } from './falling-objects.js';
import { createGroundShadow } from './ground-shadow.js';
import { emitDustTrail } from './spray-effects.js';
import { emitCrashBurst, emitEngineSmoke } from './crash-effects.js';
import { emitSplash } from './spray-effects.js';
import { createRng } from '../core/random.js';

const NOSE = new THREE.Vector3();

export function createEffectsStage(world, seed) {
  const group = new THREE.Group();
  group.name = 'effects';
  const flames = createParticlePool(1400, true);
  const smoke = createParticlePool(1800, false);
  const popups = createScorePopups();
  const markers = createGroundMarkers();
  const drops = createFallingObjects();
  const shadow = createGroundShadow(world.region.sky.sunDirection);
  const tip = new THREE.Vector3();
  const mist = { life: 0.38, size: 0.26, endSize: 1.2, a: 0, gravity: 0.4, drag: 2, r: 0.88, g: 0.96, b: 1 };
  const rng = createRng((seed || 1) * 977 + 5);
  group.add(shadow.mesh, markers.group, drops.group, smoke.points, flames.points);
  let crashShown = false;
  let lastTouchdowns = 0;
  const apron = world.region.look.apron;
  return {
    group,
    flames,
    smoke,
    popups,
    markers,
    drops,
    shadow,
    rng,
    extra: [],
    // Adds a mission-owned object (ring gates, fire rings) to the stage.
    add(object) {
      group.add(object);
      this.extra.push(object);
    },
    update(dt, state, env, wind, time) {
      if (state.onGround && !state.crashed && state.groundSpeed > 8) {
        const surface = env.surfaceAt(state.pos.x, state.pos.z);
        if (surface.kind === 'ground' || surface.kind === 'grass') {
          if (rng() < 0.6) emitDustTrail(smoke, rng, state.pos.x, state.pos.y - state.spec.gearHeight, state.pos.z, state.vel, apron);
        }
      }
      if (state.touchdownCount !== lastTouchdowns) {
        lastTouchdowns = state.touchdownCount;
        if (state.touchdown && state.touchdown.surface === 'water') emitSplash(smoke, rng, state.pos.x, env.waterLevel, state.pos.z, 1.6);
        else for (let i = 0; i < 8; i++) emitDustTrail(smoke, rng, state.pos.x, state.pos.y - state.spec.gearHeight, state.pos.z, state.vel, apron);
      }
      if (state.crashed && !crashShown) {
        crashShown = true;
        const onWater = env.surfaceAt(state.pos.x, state.pos.z).kind === 'water';
        emitCrashBurst(smoke, flames, rng, state.pos, state.vel, onWater);
      }
      if (!state.crashed) {
        NOSE.set(0, 0, -2.4).applyQuaternion(state.quat).add(state.pos);
        emitEngineSmoke(smoke, rng, NOSE, state.vel, state.health.engine);
        if (!state.onGround && state.airspeed > 28 && Math.abs(state.bank) > 0.42) {
          mist.a = Math.min(0.34, (Math.abs(state.bank) - 0.42) * 0.85);
          for (let side = -1; side <= 1; side += 2) {
            tip.set(state.spec.wingSpan * 0.5 * side, state.spec.layout === "highWing" ? 1 : -0.3, 0.55).applyQuaternion(state.quat).add(state.pos);
            mist.x = tip.x; mist.y = tip.y; mist.z = tip.z;
            mist.vx = state.vel.x * 0.38; mist.vy = state.vel.y * 0.38; mist.vz = state.vel.z * 0.38;
            smoke.spawn(mist);
          }
        }
      }
      drops.update(dt, env, wind);
      flames.update(dt);
      smoke.update(dt);
      popups.update(dt);
      shadow.update(state, env);
    },
    setViewport(heightPx, fovDeg) {
      flames.setViewport(heightPx, fovDeg);
      smoke.setViewport(heightPx, fovDeg);
    },
    dispose() {
      flames.dispose();
      smoke.dispose();
      markers.dispose();
      shadow.dispose();
    },
  };
}
