// Sortie 22, Marrow Downs: two fields of rapeseed on either side of a hedgerow south of the
// strip, eight lanes in all, with a crosswind drifting the spray.

import { fieldLanes } from '../../regions/farmland/farm-fields.js';
import { dustingStart } from './dusting-start.js';

const lanes = () => [...fieldLanes(0, -4, 4, 22), ...fieldLanes(1, -4, 4, 22)];

export const riverMeadows = {
  id: 'river-meadows',
  number: 22,
  name: 'TWO FIELDS',
  region: 'farmland',
  type: 'cropDusting',
  airframe: 'tansy',
  brief: 'Two fields south of Coldharbour, four lanes each, a hedgerow between them. The breeze is across the lanes, so the spray drifts: fly a touch upwind of the flags and keep it low.',
  objective: 'Spray 8 lanes over two fields',
  wind: { from: 100, knots: 9, gust: 2 },
  fuelFraction: 0.7,
  cargo: { mass: 0, crates: 0 },
  start(world) {
    return dustingStart(world, lanes(), 650, 40, 90);
  },
  params: {
    hopperKg: 400,
    parTime: 260,
    lanes,
  },
  medals: { bronze: 380, silver: 640, gold: 900 },
};
