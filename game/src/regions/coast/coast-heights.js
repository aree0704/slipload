// Corallin Coast height generator: green hills in the west falling to a sandy shore that wanders
// north-south, a reef shelf of shallows, deep water to the east, a headland for the lighthouse,
// a sheltered harbour bay and sea stacks off the cliffs.

import { fbm, ridged } from '../../core/noise.js';
import { smoothstep } from '../../core/math-utils.js';

const SEED = 4411;
export const HEADLAND = { x: 1250, z: -1500 };
export const HARBOUR = { x: 300, z: 700 };

// East-west position of the shoreline at a north-south position.
export function coastShoreX(z) {
  return 260 * Math.sin(z / 1700 + 0.6) + 120 * Math.sin(z / 520 + 2.1) + 40 * Math.sin(z / 190);
}

export function coastHeight(x, z) {
  const shore = coastShoreX(z);
  // Headland: a rounded spit of high ground pushing out to sea.
  const hd = Math.hypot((x - HEADLAND.x) * 0.8, z - HEADLAND.z);
  const headland = 1 - smoothstep(220, 560, hd);
  // Harbour: a bay cut into the coast.
  const bd = Math.hypot(x - HARBOUR.x, (z - HARBOUR.z) * 0.8);
  const bay = 1 - smoothstep(160, 420, bd);
  const d = x - shore - headland * 900 + bay * 380;
  let h;
  if (d < 0) {
    // Land: beach, coastal plain, then rolling hills.
    const inland = -d;
    h = 1.2 + 4 * smoothstep(0, 80, inland) + 10 * smoothstep(60, 600, inland);
    h += smoothstep(500, 2200, inland) * (fbm(x / 900, z / 900, 4, SEED) * 150 + ridged(x / 1400, z / 1400, 3, SEED + 3) * 120);
    h += (fbm(x / 160, z / 160, 2, SEED + 7) - 0.5) * 8 * smoothstep(40, 300, inland);
    h += headland * (52 * smoothstep(0, 260, inland) + fbm(x / 120, z / 120, 2, SEED + 9) * 10);
  } else {
    // Sea: a reef shelf with patches, a drop-off, deep water.
    const patch = fbm(x / 140, z / 140, 3, SEED + 11);
    h = 1.2 - 3.5 * smoothstep(0, 40, d) - 4 * smoothstep(40, 420, d) - 32 * smoothstep(380, 760, d);
    h += Math.max(0, patch - 0.55) * 9 * (1 - smoothstep(300, 520, d));
    h += headland * 30 * (1 - smoothstep(0, 120, d));
  }
  return h;
}

export function coastSurfLine(z) {
  return coastShoreX(z);
}
