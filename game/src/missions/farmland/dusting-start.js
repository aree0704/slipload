// Where a crop-dusting sortie begins: in the air, lined up with the first lane some distance
// back, low enough to set up the run.

import { airStart } from '../spawn-helpers.js';
import { headingOf } from '../../core/math-utils.js';

export function dustingStart(world, lanes, back, agl, kt) {
  const l = lanes[0];
  const dx = l.bx - l.ax;
  const dz = l.bz - l.az;
  const len = Math.hypot(dx, dz);
  const x = l.ax - (dx / len) * back;
  const z = l.az - (dz / len) * back;
  return airStart(world, x, z, agl, headingOf(dx, dz), kt, { throttle: 0.7 });
}
