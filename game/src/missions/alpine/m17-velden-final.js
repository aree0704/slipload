// Sortie 17, Hollin Valley: the mail run into Velden Meadow. A straight-in final up the valley
// with the lake off the right wing and the walls close on both sides; touchdown scored.

import { approachStart } from '../spawn-helpers.js';

export const veldenFinal = {
  id: 'velden-final',
  number: 17,
  name: 'VELDEN FINAL',
  region: 'alpine',
  type: 'ferryLanding',
  airframe: 'dunlin',
  brief: 'Mail and fresh bread for Velden. Fly the final up the valley onto the meadow strip: PAPI on the left, flaps full, gear is fixed. The air is thinner up here, so she floats long.',
  objective: 'Fly the valley final and land on Velden Meadow',
  wind: { from: 350, knots: 5, gust: 2 },
  fuelFraction: 0.5,
  cargo: { mass: 230, crates: 5 },
  start(world) {
    return approachStart(world, 'velden', 1700, 78, { flaps: 2, throttle: 0.36 });
  },
  params: {
    strip: 'velden',
  },
  medals: { bronze: 250, silver: 380, gold: 480 },
};
