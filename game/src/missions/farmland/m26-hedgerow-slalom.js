// Sortie 26, Marrow Downs: seed potatoes for the downs farms in loose sacks, flown as a slalom
// over the hedgerows south of Coldharbour. The sacks slide early; keep them centred.

import { airStart } from '../spawn-helpers.js';
import { slalomGates, slalomStartPoint } from '../slalom-gates.js';

const HEADING = 194;
const X0 = 200;
const Z0 = 500;

export const hedgerowSlalom = {
  id: 'hedgerow-slalom',
  number: 26,
  name: 'HEDGEROW SLALOM',
  region: 'farmland',
  type: 'cargoSlalom',
  airframe: 'dunlin',
  brief: 'Seed potatoes in sacks that nobody tied down. Eight gates weave over the hedgerows south of Coldharbour; each pays most when the sacks sit in the middle as you pass it.',
  objective: 'Eight slalom gates, scored on a centred load',
  wind: { from: 250, knots: 10, gust: 3 },
  fuelFraction: 0.6,
  cargo: { mass: 320, crates: 8 },
  start(world) {
    const p = slalomStartPoint(X0, Z0, HEADING, 200);
    return airStart(world, p.x, p.z, 60, HEADING, 100, { throttle: 0.75 });
  },
  params: {
    radius: 30,
    grip: 0.24,
    parTime: 125,
    gates(world) {
      return slalomGates(world, X0, Z0, HEADING, 8, 400, 80, 55);
    },
  },
  medals: { bronze: 460, silver: 780, gold: 1120 },
};
