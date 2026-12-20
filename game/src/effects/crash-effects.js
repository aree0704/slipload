// What a crash and a damaged engine look like: a burst of dust, sparks and debris puffs at the
// impact point, and a thin pale smoke trail from a hurt engine.

const P = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 1, size: 1, endSize: 1, r: 1, g: 1, b: 1, a: 1, gravity: 0, drag: 0 };

export function emitCrashBurst(smokePool, flamePool, rng, pos, vel, onWater) {
  for (let i = 0; i < 46; i++) {
    const a = rng() * Math.PI * 2;
    const s = 3 + rng() * 12;
    P.x = pos.x;
    P.y = pos.y + 0.5;
    P.z = pos.z;
    P.vx = Math.cos(a) * s + vel.x * 0.25;
    P.vy = 3 + rng() * 10;
    P.vz = Math.sin(a) * s + vel.z * 0.25;
    P.life = 1.6 + rng() * 1.6;
    P.size = 5;
    P.endSize = 20 + rng() * 14;
    if (onWater) {
      P.r = 0.95; P.g = 1; P.b = 1; P.a = 0.8;
    } else {
      P.r = 0.88; P.g = 0.76; P.b = 0.58; P.a = 0.55;
    }
    P.gravity = 3;
    P.drag = 1.1;
    smokePool.spawn(P);
  }
  if (onWater) return;
  for (let i = 0; i < 26; i++) {
    const a = rng() * Math.PI * 2;
    const s = 6 + rng() * 16;
    P.x = pos.x;
    P.y = pos.y + 0.6;
    P.z = pos.z;
    P.vx = Math.cos(a) * s;
    P.vy = 6 + rng() * 12;
    P.vz = Math.sin(a) * s;
    P.life = 0.5 + rng() * 0.7;
    P.size = 2.2;
    P.endSize = 0.6;
    P.r = 1; P.g = 0.75; P.b = 0.3; P.a = 0.9;
    P.gravity = 14;
    P.drag = 0.4;
    flamePool.spawn(P);
  }
}

// Pale smoke from the cowl when the engine is hurt: thicker the worse it is.
export function emitEngineSmoke(smokePool, rng, pos, vel, health) {
  if (health > 0.7) return;
  if (rng() > (1 - health) * 0.9) return;
  P.x = pos.x;
  P.y = pos.y;
  P.z = pos.z;
  P.vx = vel.x * 0.1 + (rng() - 0.5) * 2;
  P.vy = 1 + rng() * 2;
  P.vz = vel.z * 0.1 + (rng() - 0.5) * 2;
  P.life = 1.6 + rng();
  P.size = 2;
  P.endSize = 9;
  const grey = 0.72 + 0.2 * health;
  P.r = grey; P.g = grey; P.b = grey; P.a = 0.4;
  P.gravity = -1;
  P.drag = 0.6;
  smokePool.spawn(P);
}

// A red signal flare rising from a swimmer or a stranded party.
export function emitSignalFlare(flamePool, smokePool, rng, x, y, z, age) {
  const h = Math.min(age * 22, 70);
  P.x = x + (rng() - 0.5) * 0.6;
  P.y = y + h;
  P.z = z + (rng() - 0.5) * 0.6;
  P.vx = (rng() - 0.5) * 2;
  P.vy = 1.5;
  P.vz = (rng() - 0.5) * 2;
  P.life = 0.7;
  P.size = 7;
  P.endSize = 2;
  P.r = 1; P.g = 0.25; P.b = 0.2; P.a = 0.95;
  P.gravity = 0;
  P.drag = 0.5;
  flamePool.spawn(P);
  if (rng() < 0.5) {
    P.y = y + h * rng();
    P.life = 2.2;
    P.size = 2;
    P.endSize = 7;
    P.r = 1; P.g = 0.82; P.b = 0.8; P.a = 0.3;
    smokePool.spawn(P);
  }
}
