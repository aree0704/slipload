// Sortie 23, Marrow Downs: spare parts for the harvest. Four farms, four crates on the yard
// marks, a short hop between each with the rest of the load sliding in the turns.

import { fieldCentre } from '../../regions/farmland/farm-fields.js';
import { airStart } from '../spawn-helpers.js';

export const downsDelivery = {
  id: 'downs-delivery',
  number: 23,
  name: 'HARVEST PARTS',
  region: 'farmland',
  type: 'airDrop',
  airframe: 'dunlin',
  brief: 'Combine parts for four farms over the downs. Drop each crate in the stubble next to the yard. Short legs, so the turns come quickly, and six crates slide if you hurry them.',
  objective: 'Put crates on 4 farm marks',
  wind: { from: 240, knots: 6, gust: 2 },
  fuelFraction: 0.6,
  cargo: { mass: 270, crates: 6 },
  start(world) {
    return airStart(world, -300, 1400, 120, 350, 100, { throttle: 0.7 });
  },
  params: {
    radius: 24,
    parTime: 180,
    zones() {
      const spots = [[-1, 4], [3, 1], [5, -3], [1, -8]];
      const names = ['HOLLOWAY FARM', 'BRANK FARM', 'MILL END', 'SOUTH DOWNS FARM'];
      return spots.map(([iu, iv], i) => Object.assign({ name: names[i] }, fieldCentre(iu, iv)));
    },
  },
  medals: { bronze: 300, silver: 520, gold: 720 },
};
