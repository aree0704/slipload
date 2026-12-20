// Sortie 5, Emberfall Canyon: a shuttle with three landings. Light out of Tessaly Bar, pick up
// four more crates on the grass at Rimrock Field, deliver all six to Emberfall Strip. The second
// leg flies with three times the freight: stall speed and slide angle change between legs.

import { runwayStart } from '../spawn-helpers.js';

export const rimrockShuttle = {
  id: 'rimrock-shuttle',
  number: 5,
  name: 'RIMROCK SHUTTLE',
  region: 'canyon',
  type: 'freightShuttle',
  airframe: 'dunlin',
  brief: 'Two crates aboard at Tessaly Bar. Land at Rimrock Field on the mesa, take on four more, then bring all six down to Emberfall Strip. Heavier on the second leg: give her room in the turns.',
  objective: 'Land at Rimrock, load 4, deliver 6 at Emberfall',
  wind: { from: 220, knots: 7, gust: 3 },
  fuelFraction: 0.75,
  cargo: { mass: 90, crates: 2 },
  start(world) {
    return runwayStart(world, 'tessaly-bar');
  },
  params: {
    crateMass: 45,
    parTime: 330,
    stops: [
      { strip: 'rimrock', load: 4 },
      { strip: 'emberfall', load: -6 },
    ],
  },
  medals: { bronze: 300, silver: 520, gold: 760 },
};
