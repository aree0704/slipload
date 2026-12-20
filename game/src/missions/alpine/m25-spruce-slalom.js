// Sortie 25, Hollin Valley: a slalom up the valley floor between the spruce copses, with drums of
// stove oil for the huts riding in a frayed net. Every gate pays for how centred the load is.

import { alpineValleyX, alpineFloor } from '../../regions/alpine/alpine-heights.js';
import { airStartAt } from '../spawn-helpers.js';
import { headingOf } from '../../core/math-utils.js';

const START_Z = -2600;
const GATE_ZS = [-2150, -1700, -1250, -800, -350, 100, 550];

export const spruceSlalom = {
  id: 'spruce-slalom',
  number: 25,
  name: 'SPRUCE SLALOM',
  region: 'alpine',
  type: 'cargoSlalom',
  airframe: 'dunlin',
  brief: 'Stove oil for the huts, and the net is frayed: it lets go at a gentle bank. Weave seven gates up the valley floor and reverse each turn firmly enough to walk the drums back to the middle before the next gate.',
  objective: 'Seven slalom gates, scored on a centred load',
  wind: { from: 350, knots: 6, gust: 2 },
  fuelFraction: 0.6,
  cargo: { mass: 300, crates: 6 },
  start() {
    const x = alpineValleyX(START_Z);
    const heading = headingOf(alpineValleyX(GATE_ZS[0]) + 75 - x, GATE_ZS[0] - START_Z);
    return airStartAt(x, alpineFloor(START_Z) + 70, START_Z, heading, 100, { throttle: 0.8 });
  },
  params: {
    radius: 32,
    grip: 0.26,
    parTime: 100,
    gates() {
      return GATE_ZS.map((z, i) => ({ x: alpineValleyX(z) + (i % 2 ? -75 : 75), y: alpineFloor(z) + 60, z }));
    },
  },
  medals: { bronze: 420, silver: 700, gold: 1000 },
};
