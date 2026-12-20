// Sortie 15, Corallin Coast: the afternoon sea breeze straight across Amarel Strip. Fly the
// final with 14 kt from the right and a full load that wants to slide when you dip a wing to
// hold the centreline.

import { approachStart } from '../spawn-helpers.js';

export const amarelCrosswind = {
  id: 'amarel-crosswind',
  number: 15,
  name: 'AMAREL CROSSWIND',
  region: 'coast',
  type: 'ferryLanding',
  airframe: 'dunlin',
  brief: 'The breeze is 14 kt straight across Amarel. Crab on final, kick it straight at the flare, and remember that every wing-down correction leans the freight toward that wing.',
  objective: 'Land on Amarel Strip in a 14 kt crosswind',
  wind: { from: 82, knots: 14, gust: 4 },
  fuelFraction: 0.45,
  cargo: { mass: 260, crates: 6 },
  start(world) {
    return approachStart(world, 'amarel', 1800, 80, { flaps: 2, throttle: 0.4 });
  },
  params: {
    strip: 'amarel',
  },
  medals: { bronze: 240, silver: 370, gold: 470 },
};
