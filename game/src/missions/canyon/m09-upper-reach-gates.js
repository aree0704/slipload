// Sortie 9, Emberfall Canyon: the upper reach in the twin. Seven gates, eight heavy crates, a
// faster aircraft that turns wider: the net still holds only to 24 degrees.

import { canyonFlyingLineX } from '../../regions/canyon/canyon-heights.js';
import { airStartAt } from '../spawn-helpers.js';
import { headingOf } from '../../core/math-utils.js';

const START_Z = -3300;
const GATE_ZS = [-2700, -2100, -1500, -900, -300, 300, 900];
const GATE_HEIGHTS = [110, 104, 100, 96, 100, 104, 110];

export const upperReachGates = {
  id: 'upper-reach-gates',
  number: 9,
  name: 'UPPER REACH',
  region: 'canyon',
  type: 'ringCourse',
  airframe: 'heron',
  brief: 'Eight crates of generator parts up the river in the Twin Heron. She is fast and she turns wide: plan the bends early, keep the bank shallow and the freight stays put.',
  objective: 'Seven gates upriver in the twin, 8 crates aboard',
  wind: { from: 10, knots: 6, gust: 2 },
  fuelFraction: 0.8,
  cargo: { mass: 400, crates: 8 },
  start() {
    const x = canyonFlyingLineX(START_Z);
    const heading = headingOf(canyonFlyingLineX(GATE_ZS[0]) - x, GATE_ZS[0] - START_Z);
    return airStartAt(x, 110, START_Z, heading, 130, { throttle: 0.85 });
  },
  params: {
    radius: 34,
    parTime: 75,
    speedBand: [120, 160],
    gates() {
      return GATE_ZS.map((z, i) => ({ x: canyonFlyingLineX(z), y: GATE_HEIGHTS[i], z }));
    },
  },
  medals: { bronze: 380, silver: 800, gold: 1300 },
};
