// Sortie 24, Marrow Downs: home to Coldharbour Farm's grass strip with a gusty crosswind off the
// ridge and a full load of seed sacks. Touchdown scored.

import { approachStart } from '../spawn-helpers.js';

export const coldharbourGrass = {
  id: 'coldharbour-grass',
  number: 24,
  name: 'COLDHARBOUR GRASS',
  region: 'farmland',
  type: 'ferryLanding',
  airframe: 'dunlin',
  brief: 'Seed sacks for Coldharbour. The grass strip is short and soft, and the wind gusts across it off the ridge. Hold the centreline with a wing down into wind, and remember the sacks lean with the wing.',
  objective: 'Land on Coldharbour grass in a gusty crosswind',
  wind: { from: 300, knots: 11, gust: 5 },
  fuelFraction: 0.45,
  cargo: { mass: 300, crates: 6 },
  start(world) {
    return approachStart(world, 'coldharbour', 1700, 78, { flaps: 2, throttle: 0.38 });
  },
  params: {
    strip: 'coldharbour',
  },
  medals: { bronze: 240, silver: 370, gold: 470 },
};
