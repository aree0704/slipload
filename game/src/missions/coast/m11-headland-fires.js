// Sortie 11, Corallin Coast: brush fires on the headland below Bellwick Light and behind Port
// Amarel. The floatplane scoops the bay; the water in the tank sloshes at 17 degrees of bank.

import { coastShoreX, HEADLAND, HARBOUR } from '../../regions/coast/coast-heights.js';
import { airStart } from '../spawn-helpers.js';

export const headlandFires = {
  id: 'headland-fires',
  number: 11,
  name: 'HEADLAND FIRES',
  region: 'coast',
  type: 'waterBombing',
  airframe: 'skimmer',
  brief: 'Four brush fires: two on the Bellwick headland, two in the scrub behind Port Amarel. Scoop the bay inside the reef, keep the turns gentle with a full tank, and drop upwind of the flames.',
  objective: 'Scoop the bay and put out 4 brush fires',
  wind: { from: 95, knots: 7, gust: 2 },
  fuelFraction: 0.8,
  cargo: { mass: 0, crates: 0 },
  start() {
    return airStart(null, coastShoreX(400) + 450, 400, 60, 8, 90, { throttle: 0.75 });
  },
  params: {
    tankKg: 450,
    parTime: 300,
    scoopPoint: { x: coastShoreX(-200) + 400, z: -200 },
    fires() {
      return [
        { name: 'LIGHT SCRUB', x: HEADLAND.x + 260, z: HEADLAND.z + 120, radius: 15 },
        { name: 'CLIFF GRASS', x: HEADLAND.x + 120, z: HEADLAND.z - 180, radius: 13 },
        { name: 'PORT RIDGE', x: HARBOUR.x - 420, z: HARBOUR.z + 220, radius: 16 },
        { name: 'MILL FIELD', x: coastShoreX(1300) - 380, z: 1300, radius: 15 },
      ];
    },
  },
  medals: { bronze: 380, silver: 700, gold: 1000 },
};
