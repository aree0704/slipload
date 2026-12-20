// Sortie 3, Emberfall Canyon: bring the loaded Dunlin home to Emberfall Strip on the upper bench.
// A straight-in final between the walls; the touchdown is scored and a shifted load costs points.

import { approachStart } from '../spawn-helpers.js';

export const emberfallFinal = {
  id: 'emberfall-final',
  number: 3,
  name: 'EMBERFALL FINAL',
  region: 'canyon',
  type: 'ferryLanding',
  typeLabel: 'FERRY & LAND',
  airframe: 'dunlin',
  brief: 'Bring six crates of mail down onto Emberfall Strip. The bench is narrow and the walls are close: fly the PAPI, flaps full, and keep the load where it is.',
  objective: 'Fly the final and land on Emberfall Strip',
  wind: { from: 330, knots: 6, gust: 2 },
  fuelFraction: 0.5,
  cargo: { mass: 240, crates: 6 },
  start(world) {
    return approachStart(world, 'emberfall', 1700, 80, { flaps: 2, throttle: 0.38 });
  },
  params: {
    strip: 'emberfall',
  },
  medals: { bronze: 250, silver: 380, gold: 480 },
};
