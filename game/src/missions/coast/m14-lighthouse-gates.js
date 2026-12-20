// Sortie 14, Corallin Coast: a sightseeing loop for the tourist board: six gates around the
// Bellwick headland and over the sea stacks, low over the reef, with a full cabin of luggage.

import { coastShoreX, HEADLAND } from '../../regions/coast/coast-heights.js';
import { airStartAt } from '../spawn-helpers.js';

const GATES = [
  [380, -300, 55],
  [520, -900, 50],
  [650, -1500, 60],
  [420, -2050, 55],
  [-80, -2150, 65],
  [-350, -1700, 70],
];

export const lighthouseGates = {
  id: 'lighthouse-gates',
  number: 14,
  name: 'LIGHTHOUSE LOOP',
  region: 'coast',
  type: 'ringCourse',
  airframe: 'dunlin',
  brief: 'The tourist board wants their film: six gates round Bellwick headland, low over the stacks. A full hold of luggage rides loose, and the loop turns left all the way: it will pile up on the left.',
  objective: 'Six gates around the headland, luggage aboard',
  wind: { from: 90, knots: 7, gust: 2 },
  fuelFraction: 0.7,
  cargo: { mass: 280, crates: 6 },
  start() {
    return airStartAt(coastShoreX(400) + 360, 55, 400, 358, 105, { throttle: 0.8 });
  },
  params: {
    radius: 30,
    parTime: 85,
    speedBand: [90, 120],
    gates() {
      return GATES.map(([dx, z, y], i) => ({ x: (i < 3 ? coastShoreX(z) : HEADLAND.x) + dx, y, z }));
    },
  },
  medals: { bronze: 350, silver: 750, gold: 1250 },
};
