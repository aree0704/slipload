// Sortie 13, Corallin Coast: the engine quits over the sea north of Amarel Strip. Glide in over
// the beach; the crates decide whether the beach is in reach or the lagoon is the runway.

import { approachStart } from '../spawn-helpers.js';

export const bellwickGlide = {
  id: 'bellwick-glide',
  number: 13,
  name: 'SILENT FINAL',
  region: 'coast',
  type: 'engineOut',
  airframe: 'dunlin',
  brief: 'Fuel contamination: the engine will quit off Amarel. Hold 65 kt, turn for the strip and read the reach. The sea breeze is a headwind on final, so you will need more height than you think.',
  objective: 'Engine failure: glide onto Amarel Strip',
  wind: { from: 350, knots: 9, gust: 2 },
  fuelFraction: 0.4,
  cargo: { mass: 250, crates: 5 },
  start(world) {
    const s = approachStart(world, 'amarel', 3000, 80, { throttle: 0.6 });
    s.y += 260;
    return s;
  },
  params: {
    strip: 'amarel',
    failAfter: 5,
    glideRatio: 9,
  },
  medals: { bronze: 200, silver: 340, gold: 460 },
};
