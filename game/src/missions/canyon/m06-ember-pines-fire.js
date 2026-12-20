// Sortie 6, Emberfall Canyon: lightning has lit the pines on the river banks. Scoop from the
// Tessaly's reach and put three fires out. The Tansy carries a water tank: full, it is the
// heaviest she flies, and the water sloshes at a lower bank than freight slides.

import { canyonRiverX, canyonFlyingLineX } from '../../regions/canyon/canyon-heights.js';
import { airStart } from '../spawn-helpers.js';
import { headingOf } from '../../core/math-utils.js';

export const emberPinesFire = {
  id: 'ember-pines-fire',
  number: 6,
  name: 'EMBER PINES',
  region: 'canyon',
  type: 'waterBombing',
  airframe: 'tansy',
  brief: 'Three fires in the bank pines below Tessaly Bar. Skim the river under 10 ft at speed to scoop, climb out gently with a full tank, and lead the drop: the water falls like a crate.',
  objective: 'Scoop the river and put out 3 bank fires',
  wind: { from: 200, knots: 5, gust: 1 },
  fuelFraction: 0.8,
  cargo: { mass: 0, crates: 0 },
  start(world) {
    const x = canyonFlyingLineX(600);
    return airStart(world, x, 600, 40, headingOf(canyonFlyingLineX(200) - x, -400), 95, { throttle: 0.8 });
  },
  params: {
    tankKg: 500,
    parTime: 260,
    scoopPoint: { x: canyonRiverX(-200), z: -200 },
    fires() {
      return [
        { name: 'BAR PINES', x: canyonRiverX(-1150) - 70, z: -1150, radius: 16 },
        { name: 'NARROWS EDGE', x: canyonRiverX(-1700) + 75, z: -1700, radius: 14 },
        { name: 'SANDBAR STAND', x: canyonRiverX(-2350) - 65, z: -2350, radius: 15 },
      ];
    },
  },
  medals: { bronze: 300, silver: 560, gold: 820 },
};
