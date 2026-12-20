// Sortie 19, Hollin Valley: up to the shelf and back. Six crates out of Velden Meadow, four of
// them for the hut on Hollin Shelf (a short grass bench 260 m above the floor), two back down
// for Velden. Heavy and climbing on the first leg, light and descending on the second.

import { runwayStart } from '../spawn-helpers.js';

export const shelfShuttle = {
  id: 'shelf-shuttle',
  number: 19,
  name: 'SHELF SHUTTLE',
  region: 'alpine',
  type: 'freightShuttle',
  airframe: 'dunlin',
  brief: 'Six crates aboard at Velden. Climb to Hollin Shelf, a 460 m grass bench on the west wall, and land uphill. Leave four, take off light, and bring the last two back to the meadow.',
  objective: 'Deliver 4 to Hollin Shelf, 2 back to Velden',
  wind: { from: 30, knots: 6, gust: 3 },
  fuelFraction: 0.7,
  cargo: { mass: 270, crates: 6 },
  start(world) {
    return runwayStart(world, 'velden');
  },
  params: {
    crateMass: 45,
    parTime: 300,
    stops: [
      { strip: 'hollin-shelf', load: -4 },
      { strip: 'velden', load: -2 },
    ],
  },
  medals: { bronze: 300, silver: 520, gold: 760 },
};
