// Sortie 1, Emberfall Canyon: an express freight run through eight gates down the Tessaly River.
// Six loose crates ride in the hold and the Dunlin still wears a patched left wing: bank past
// what the net holds and the load slides.

import { canyonRiverX } from '../../regions/canyon/canyon-heights.js';
import { airStartAt } from '../spawn-helpers.js';

const START_Z = 1250;
const GATE_ZS = [860, 480, 60, -370, -800, -1230, -1660, -2090];
const GATE_HEIGHTS = [104, 110, 98, 90, 104, 92, 86, 98];

export const tessalyGates = {
  id: 'tessaly-gates',
  number: 1,
  name: 'TESSALY EXPRESS',
  region: 'canyon',
  type: 'ringCourse',
  airframe: 'dunlin',
  brief: 'Six crates of pump parts for the river camps, eight gates below the rim. The net holds to about 24 degrees of bank: turn harder and the freight slides.',
  objective: 'Fly 8 gates below the rim without losing the load',
  wind: { from: 200, knots: 5, gust: 2 },
  fuelFraction: 0.8,
  cargo: { mass: 270, crates: 6 },
  startHealth: { leftWing: 0.71 },
  start() {
    return airStartAt(canyonRiverX(START_Z), 106, START_Z, 352, 112, { throttle: 0.9 });
  },
  params: {
    radius: 27,
    parTime: 75,
    speedBand: [95, 125],
    gates() {
      return GATE_ZS.map((z, i) => ({ x: canyonRiverX(z), y: GATE_HEIGHTS[i], z }));
    },
  },
  medals: { bronze: 420, silver: 900, gold: 1500 },
};
