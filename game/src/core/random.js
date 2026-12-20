// Seeded random numbers: every region, scatter field and shot is reproducible from its seed.

export function createRng(seed) {
  let a = (seed >>> 0) || 1;
  function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  next.range = function range(low, high) {
    return low + (high - low) * next();
  };
  next.int = function int(low, high) {
    return Math.floor(low + (high - low + 1) * next());
  };
  next.pick = function pick(list) {
    return list[Math.floor(next() * list.length)];
  };
  next.chance = function chance(p) {
    return next() < p;
  };
  return next;
}

// Hash of an integer lattice point to 0..1, stable for a given seed.
export function hash2(ix, iz, seed) {
  let h = (ix * 374761393 + iz * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export function hashString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
