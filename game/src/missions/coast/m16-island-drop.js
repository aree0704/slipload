// Sortie 16, Corallin Coast: the twin with ten crates for the beach camps north of the harbour.
// Five marks, fast passes, and a lot of weight that shifts when you reverse for the next mark.

import { coastShoreX, HARBOUR } from '../../regions/coast/coast-heights.js';
import { airStart } from '../spawn-helpers.js';

export const islandDrop = {
  id: 'island-drop',
  number: 16,
  name: 'BEACH CAMP SUPPLY',
  region: 'coast',
  type: 'airDrop',
  airframe: 'heron',
  brief: 'Ten crates for five beach camps, in the Twin Heron. Fast passes over the sand, the breeze off the sea carries the chutes inland, and ten crates shifting in a reversal turn is a lot of weight.',
  objective: 'Put crates on 5 beach marks from the twin',
  wind: { from: 100, knots: 8, gust: 2 },
  fuelFraction: 0.5,
  cargo: { mass: 450, crates: 10 },
  start() {
    return airStart(null, coastShoreX(-1200) + 300, -1200, 80, 178, 120, { throttle: 0.7 });
  },
  params: {
    radius: 24,
    parTime: 200,
    zones() {
      return [
        { name: 'SOUTH BEACH', x: coastShoreX(-500) - 30, z: -500 },
        { name: 'HARBOUR MOLE', x: HARBOUR.x + 80, z: HARBOUR.z - 120 },
        { name: 'PALM POINT', x: coastShoreX(1200) - 30, z: 1200 },
        { name: 'TURTLE BAY', x: coastShoreX(1800) - 25, z: 1800 },
        { name: 'NORTH CAMP', x: coastShoreX(2400) - 30, z: 2400 },
      ];
    },
  },
  medals: { bronze: 360, silver: 640, gold: 880 },
};
