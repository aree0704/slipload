// Sortie 21, Marrow Downs: six lanes over the wheat east of Coldharbour Farm in the Tansy. The
// hopper is full and sloshes; every lane it gets lighter and the CG creeps back.

import { fieldLanes } from '../../regions/farmland/farm-fields.js';
import { dustingStart } from './dusting-start.js';

const lanes = () => fieldLanes(2, 2, 6, 20);

export const coldharbourDusting = {
  id: 'coldharbour-dusting',
  number: 21,
  name: 'COLDHARBOUR WHEAT',
  region: 'farmland',
  type: 'cropDusting',
  airframe: 'tansy',
  brief: 'Six lanes over the big field east of the farm. Boom on at the flag, hold 6 to 26 ft over the crop, boom off at the far flag, and reverse gently: a full hopper sloshes in a steep turn.',
  objective: 'Spray 6 lanes, 85% coverage each, little drift',
  wind: { from: 250, knots: 4, gust: 1 },
  fuelFraction: 0.7,
  cargo: { mass: 0, crates: 0 },
  start(world) {
    return dustingStart(world, lanes(), 700, 40, 90);
  },
  params: {
    hopperKg: 320,
    parTime: 200,
    lanes,
  },
  medals: { bronze: 300, silver: 500, gold: 700 },
};
