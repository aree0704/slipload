// Sortie 2, Corallin Coast: air-drop supplies up the shore to the beach camps and the Bellwick
// light. Left late from the mainland, so the tanks are thin: a divert call is coming.

import { coastShoreX, HEADLAND } from '../../regions/coast/coast-heights.js';
import { airStart } from '../spawn-helpers.js';

export const bellwickSupply = {
  id: 'bellwick-supply',
  number: 2,
  name: 'BELLWICK SUPPLY RUN',
  region: 'coast',
  type: 'airDrop',
  airframe: 'dunlin',
  brief: 'Four drops: two beach camps, the reef hut and the Bellwick lighthouse keeper. Tanks are thin, the crates are loose, and the sea breeze carries every chute.',
  objective: 'Put 4 crates on the marks before the fuel runs out',
  wind: { from: 95, knots: 9, gust: 3 },
  fuelFraction: 0.235,
  cargo: { mass: 280, crates: 7 },
  start() {
    return airStart(null, coastShoreX(2100) + 260, 2100, 70, 345, 104, { throttle: 0.75 });
  },
  params: {
    radius: 22,
    parTime: 170,
    zones() {
      return [
        { name: 'SANDPIPER CAMP', x: coastShoreX(1350) - 25, z: 1350 },
        { name: 'REEF HUT', x: coastShoreX(500) + 140, z: 500 },
        { name: 'CORAL BAY CAMP', x: coastShoreX(-500) - 30, z: -500 },
        { name: 'BELLWICK LIGHT', x: HEADLAND.x + 470, z: HEADLAND.z + 40 },
      ];
    },
  },
  medals: { bronze: 300, silver: 520, gold: 720 },
};
