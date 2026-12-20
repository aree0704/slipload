// Sortie 1, Emberfall Canyon: an express freight run through eight gates down the Tessaly River.
// Six loose crates ride in the hold and the Dunlin still wears a patched left wing: bank past
// what the net holds and the load slides.

import { canyonFlyingLineX } from '../../regions/canyon/canyon-heights.js';
import { airStartAt } from '../spawn-helpers.js';
import { headingOf } from '../../core/math-utils.js';

const START_Z = 1300;
const GATE_ZS = [900, 500, 100, -300, -1000, -1400, -1800, -2200];
const GATE_HEIGHTS = [100, 104, 96, 90, 96, 90, 86, 94];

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
    const x = canyonFlyingLineX(START_Z);
    const heading = headingOf(canyonFlyingLineX(GATE_ZS[0]) - x, GATE_ZS[0] - START_Z);
    return airStartAt(x, 102, START_Z, heading, 112, { throttle: 0.9 });
  },
  params: {
    radius: 30,
    parTime: 80,
    speedBand: [95, 125],
    gates() {
      return GATE_ZS.map((z, i) => ({ x: canyonFlyingLineX(z), y: GATE_HEIGHTS[i], z }));
    },
  },
  medals: { bronze: 420, silver: 900, gold: 1500 },
};
