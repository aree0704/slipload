// Sortie 4, Emberfall Canyon: a low run down the Cinder Narrows under a 230 ft ceiling, out of
// sight of the ridge. Six checkpoints on the river; the bends make you bank, the ceiling stops
// you climbing out to sort the load.

import { canyonFlyingLineX } from '../../regions/canyon/canyon-heights.js';
import { airStart } from '../spawn-helpers.js';
import { headingOf } from '../../core/math-utils.js';

const START_Z = 2500;
const CHECK_ZS = [1900, 1200, 400, -400, -1200, -2000];

export const cinderNarrowsRun = {
  id: 'cinder-narrows-run',
  number: 4,
  name: 'CINDER NARROWS',
  region: 'canyon',
  type: 'canyonRun',
  airframe: 'dunlin',
  brief: 'Medical crates for the Narrows camp, and the survey crew on the ridge must not see you. Stay under 230 ft above the river all the way down. Low means tight bends, and tight bends move freight.',
  objective: 'Six checkpoints down the river, never above 230 ft',
  wind: { from: 190, knots: 4, gust: 2 },
  fuelFraction: 0.7,
  cargo: { mass: 250, crates: 6 },
  start(world) {
    const x = canyonFlyingLineX(START_Z);
    const heading = headingOf(canyonFlyingLineX(CHECK_ZS[0]) - x, CHECK_ZS[0] - START_Z);
    return airStart(world, x, START_Z, 45, heading, 100, { throttle: 0.75 });
  },
  params: {
    ceiling: 70,
    floor: 8,
    radius: 90,
    checkpoints() {
      return CHECK_ZS.map((z, i) => ({ x: canyonFlyingLineX(z), z, name: `MARKER ${i + 1}` }));
    },
  },
  medals: { bronze: 450, silver: 750, gold: 1000 },
};
