// A ground fire: many additive flame sprites licking upward, embers, and thin light-grey smoke
// puffs rising and drifting with the wind. Intensity falls as water lands on it.

const PARTICLE = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 1, size: 1, endSize: 1, r: 1, g: 1, b: 1, a: 1, gravity: 0, drag: 0 };

export function createFire(x, y, z, radius) {
  return { x, y, z, radius, intensity: 1, out: false, flameClock: 0, smokeClock: 0 };
}

// Emits this step's flames and smoke for one fire into the two particle pools.
export function emitFire(fire, flamePool, smokePool, rng, dt, windX, windZ) {
  if (fire.out) return;
  const p = PARTICLE;
  fire.flameClock += dt * (10 + 34 * fire.intensity);
  while (fire.flameClock >= 1) {
    fire.flameClock -= 1;
    const a = rng() * Math.PI * 2;
    const r = fire.radius * Math.sqrt(rng()) * (0.4 + 0.6 * fire.intensity);
    p.x = fire.x + Math.cos(a) * r;
    p.z = fire.z + Math.sin(a) * r;
    p.y = fire.y + 0.5;
    p.vx = windX * 0.3 + (rng() - 0.5) * 1.5;
    p.vz = windZ * 0.3 + (rng() - 0.5) * 1.5;
    p.vy = 5 + rng() * 7;
    p.life = 0.5 + rng() * 0.6;
    p.size = 5 + rng() * 5;
    p.endSize = 1.2;
    const hot = rng();
    p.r = 1;
    p.g = 0.42 + 0.45 * hot;
    p.b = 0.08 + 0.2 * hot * hot;
    p.a = 0.7;
    p.gravity = -2;
    p.drag = 0.4;
    flamePool.spawn(p);
  }
  fire.smokeClock += dt * (3 + 5 * fire.intensity);
  while (fire.smokeClock >= 1) {
    fire.smokeClock -= 1;
    p.x = fire.x + (rng() - 0.5) * fire.radius;
    p.z = fire.z + (rng() - 0.5) * fire.radius;
    p.y = fire.y + 5 + rng() * 3;
    p.vx = windX * 0.8 + (rng() - 0.5);
    p.vz = windZ * 0.8 + (rng() - 0.5);
    p.vy = 6 + rng() * 3;
    p.life = 3.2 + rng() * 2;
    p.size = 7;
    p.endSize = 26 + rng() * 12;
    const grey = 0.86 + rng() * 0.1;
    p.r = grey;
    p.g = grey;
    p.b = grey + 0.02;
    p.a = 0.3;
    p.gravity = -0.6;
    p.drag = 0.25;
    smokePool.spawn(p);
  }
}

// Water on a fire knocks its intensity down; steam shows the hit. Returns true when it goes out.
export function douseFire(fire, amount, smokePool, rng) {
  if (fire.out) return false;
  fire.intensity = Math.max(0, fire.intensity - amount);
  const p = PARTICLE;
  for (let i = 0; i < 16; i++) {
    p.x = fire.x + (rng() - 0.5) * fire.radius * 1.6;
    p.z = fire.z + (rng() - 0.5) * fire.radius * 1.6;
    p.y = fire.y + 1;
    p.vx = (rng() - 0.5) * 4;
    p.vz = (rng() - 0.5) * 4;
    p.vy = 5 + rng() * 5;
    p.life = 1.6 + rng();
    p.size = 8;
    p.endSize = 24;
    p.r = 1;
    p.g = 1;
    p.b = 1;
    p.a = 0.45;
    p.gravity = -0.5;
    p.drag = 0.5;
    smokePool.spawn(p);
  }
  if (fire.intensity <= 0.05) {
    fire.out = true;
    return true;
  }
  return false;
}
