// Water and dust thrown as particles: the water-bomb drop, the scoop wake behind the floats,
// splashes where something lands in water, crop spray from the boom and dust off a rough roll.

const P = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 1, size: 1, endSize: 1, r: 1, g: 1, b: 1, a: 1, gravity: 0, drag: 0 };

// A sheet of water falling from the belly: called every step while the tank empties.
export function emitWaterDrop(pool, rng, pos, vel, count) {
  for (let i = 0; i < count; i++) {
    P.x = pos.x + (rng() - 0.5) * 3;
    P.y = pos.y - 1 + (rng() - 0.5);
    P.z = pos.z + (rng() - 0.5) * 3;
    P.vx = vel.x * 0.75 + (rng() - 0.5) * 5;
    P.vy = vel.y * 0.5 - 2 - rng() * 4;
    P.vz = vel.z * 0.75 + (rng() - 0.5) * 5;
    P.life = 2.2 + rng() * 1.2;
    P.size = 3.5 + rng() * 2;
    P.endSize = 9 + rng() * 5;
    P.r = 0.82;
    P.g = 0.94;
    P.b = 1;
    P.a = 0.75;
    P.gravity = 9;
    P.drag = 0.9;
    pool.spawn(P);
  }
}

// White wake and spray kicked up while skimming the surface to scoop.
export function emitScoopWake(pool, rng, pos, vel, waterY, count) {
  for (let i = 0; i < count; i++) {
    const side = rng() < 0.5 ? -1.4 : 1.4;
    P.x = pos.x + side + (rng() - 0.5);
    P.y = waterY + 0.2;
    P.z = pos.z + (rng() - 0.5) * 2;
    P.vx = vel.x * 0.25 + (rng() - 0.5) * 7;
    P.vy = 3 + rng() * 6;
    P.vz = vel.z * 0.25 + (rng() - 0.5) * 7;
    P.life = 0.9 + rng() * 0.9;
    P.size = 2.5;
    P.endSize = 8 + rng() * 5;
    P.r = 1;
    P.g = 1;
    P.b = 1;
    P.a = 0.8;
    P.gravity = 9;
    P.drag = 1.2;
    pool.spawn(P);
  }
}

// A ring of spray where a crate, raft or aircraft hits the water.
export function emitSplash(pool, rng, x, y, z, strength) {
  const n = Math.round(18 * strength);
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2;
    const s = (2 + rng() * 6) * strength;
    P.x = x;
    P.y = y + 0.3;
    P.z = z;
    P.vx = Math.cos(a) * s;
    P.vy = (5 + rng() * 9) * Math.sqrt(strength);
    P.vz = Math.sin(a) * s;
    P.life = 0.9 + rng() * 0.8;
    P.size = 2.5;
    P.endSize = 9 * strength;
    P.r = 0.95;
    P.g = 1;
    P.b = 1;
    P.a = 0.85;
    P.gravity = 11;
    P.drag = 0.8;
    pool.spawn(P);
  }
}

// Fine pale mist trailing from each boom nozzle while dusting.
export function emitCropSpray(pool, rng, x, y, z, vel) {
  P.x = x;
  P.y = y;
  P.z = z;
  P.vx = vel.x * 0.2 + (rng() - 0.5) * 1.5;
  P.vy = -1.5 - rng();
  P.vz = vel.z * 0.2 + (rng() - 0.5) * 1.5;
  P.life = 1.6 + rng() * 0.8;
  P.size = 1.4;
  P.endSize = 6.5;
  P.r = 0.96;
  P.g = 1;
  P.b = 0.86;
  P.a = 0.5;
  P.gravity = 1.2;
  P.drag = 1.4;
  pool.spawn(P);
}

// Tan dust behind the wheels on dirt and grass.
export function emitDustTrail(pool, rng, x, y, z, vel, tint) {
  P.x = x + (rng() - 0.5) * 2;
  P.y = y + 0.3;
  P.z = z + (rng() - 0.5) * 2;
  P.vx = -vel.x * 0.08 + (rng() - 0.5) * 2;
  P.vy = 1 + rng() * 2;
  P.vz = -vel.z * 0.08 + (rng() - 0.5) * 2;
  P.life = 1.4 + rng();
  P.size = 3;
  P.endSize = 13;
  P.r = tint ? tint[0] : 0.9;
  P.g = tint ? tint[1] : 0.8;
  P.b = tint ? tint[2] : 0.62;
  P.a = 0.4;
  P.gravity = -0.3;
  P.drag = 0.9;
  pool.spawn(P);
}
