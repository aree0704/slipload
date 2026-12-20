// Where the aircraft will come down: follows the present flight path to the surface if it is
// descending, otherwise glides at the best glide ratio as if the engine had just stopped. On
// the ground it gives where the roll will stop under braking.

const BEST_GLIDE_RATIO = 9;

export function predictTouchdown(state, env, out) {
  const speed = Math.hypot(state.vel.x, state.vel.z);
  if (speed < 1) {
    out.valid = false;
    return out;
  }
  const dx = state.vel.x / speed;
  const dz = state.vel.z / speed;
  if (state.onGround) {
    // Stopping distance at the braking the surface gives.
    const stop = (speed * speed) / (2 * 9.81 * 0.42);
    out.x = state.pos.x + dx * stop;
    out.z = state.pos.z + dz * stop;
    out.y = env.heightAt(out.x, out.z);
    out.kind = 'stop';
    out.distance = stop;
    out.valid = speed > 3;
    return out;
  }
  // Descent per metre flown: the steeper of the present path and the best glide.
  const pathSlope = -state.vel.y / speed;
  const powered = pathSlope > 1 / BEST_GLIDE_RATIO;
  const slope = powered ? pathSlope : 1 / (BEST_GLIDE_RATIO * (0.55 + 0.45 * state.handling.liftFactor));
  let y = state.pos.y - state.spec.gearHeight;
  let x = state.pos.x;
  let z = state.pos.z;
  const step = 30;
  for (let i = 0; i < 160; i++) {
    x += dx * step;
    z += dz * step;
    y -= slope * step;
    const ground = Math.max(env.heightAt(x, z), env.waterLevel ?? -1e9);
    if (y <= ground) {
      out.x = x;
      out.z = z;
      out.y = ground;
      out.kind = powered ? 'touchdown' : 'glide';
      out.distance = (i + 1) * step;
      out.valid = true;
      return out;
    }
  }
  out.valid = false;
  return out;
}

export function createTouchdownPrediction() {
  return { x: 0, y: 0, z: 0, kind: 'glide', distance: 0, valid: false };
}
