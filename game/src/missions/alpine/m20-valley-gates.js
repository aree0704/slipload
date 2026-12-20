// Sortie 20, Hollin Valley: the valley-floor gates, north to south over the lake and the
// meadow, low and fast, with a load of building timber that slides in every turn.

import { alpineValleyX, alpineFloor } from '../../regions/alpine/alpine-heights.js';
import { airStartAt } from '../spawn-helpers.js';
import { headingOf } from '../../core/math-utils.js';

const START_Z = 2700;
const GATE_ZS = [2100, 1500, 900, 300, -300, -1100, -1800, -2500];

export const valleyGates = {
  id: 'valley-gates',
  number: 20,
  name: 'VALLEY FLOOR',
  region: 'alpine',
  type: 'ringCourse',
  airframe: 'dunlin',
  brief: 'Timber for the new hut at the valley head: eight gates down the floor, over the lake and past Velden. The valley bends gently, but the timber slides as soon as you bank past the net.',
  objective: 'Eight gates down the valley floor, timber aboard',
  wind: { from: 170, knots: 6, gust: 2 },
  fuelFraction: 0.8,
  cargo: { mass: 300, crates: 6 },
  start() {
    const x = alpineValleyX(START_Z);
    const heading = headingOf(alpineValleyX(GATE_ZS[0]) - x, GATE_ZS[0] - START_Z);
    return airStartAt(x, alpineFloor(START_Z) + 70, START_Z, heading, 110, { throttle: 0.85 });
  },
  params: {
    radius: 30,
    parTime: 85,
    speedBand: [95, 125],
    gates() {
      return GATE_ZS.map((z, i) => ({ x: alpineValleyX(z) + (i % 2 ? 40 : -40), y: alpineFloor(z) + 60 + (i % 3) * 10, z }));
    },
  },
  medals: { bronze: 420, silver: 900, gold: 1500 },
};
