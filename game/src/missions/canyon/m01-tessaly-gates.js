// Mission 1, Emberfall Canyon: ring course down the Tessaly River between the lower walls.

import { canyonRiverX } from '../../regions/canyon/canyon-heights.js';
import { airStartAt } from '../spawn-helpers.js';

const START_Z = 1150;
const GATE_ZS = [760, 380, -40, -470, -900, -1330, -1760, -2190];
const GATE_HEIGHTS = [104, 112, 96, 88, 108, 92, 84, 100];

export const tessalyGates = {
  id: 'tessaly-gates',
  number: 1,
  name: 'TESSALY GATES',
  region: 'canyon',
  type: 'ringCourse',
  airframe: 'dunlin',
  brief: 'Eight gates down the river, below the rim. Hold the line through the bends: every clean gate raises the multiplier.',
  objective: 'Fly all 8 gates in order, stay below the rim',
  wind: { from: 200, knots: 4, gust: 2 },
  fuelFraction: 0.8,
  start(world) {
    return airStartAt(canyonRiverX(START_Z), 106, START_Z, 352, 112, { throttle: 0.86 });
  },
  params: {
    radius: 27,
    parTime: 75,
    gates() {
      return GATE_ZS.map((z, i) => ({ x: canyonRiverX(z), y: GATE_HEIGHTS[i], z }));
    },
  },
  medals: { bronze: 420, silver: 900, gold: 1500 },
};
