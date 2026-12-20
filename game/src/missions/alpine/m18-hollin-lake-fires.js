// Sortie 18, Hollin Valley: lightning fires in the spruce above Hollin Lake. Scoop the lake in
// the floatplane and climb to the fires on the walls with a sloshing tank.

import { alpineValleyX, alpineHeight, ALPINE_WATER, LAKE } from '../../regions/alpine/alpine-heights.js';
import { airStart } from '../spawn-helpers.js';

export const hollinLakeFires = {
  id: 'hollin-lake-fires',
  number: 18,
  name: 'HOLLIN LAKE FIRES',
  region: 'alpine',
  type: 'waterBombing',
  airframe: 'skimmer',
  brief: 'Three lightning fires in the spruce above the lake. Scoop on the long axis of Hollin Lake, then climb out gently to the fires on the walls: a full tank sloshes at 17 degrees of bank.',
  objective: 'Scoop the lake and put out 3 forest fires',
  wind: { from: 200, knots: 5, gust: 2 },
  fuelFraction: 0.8,
  cargo: { mass: 0, crates: 0 },
  start() {
    const z = LAKE.z - 1300;
    return airStart(null, alpineValleyX(z), z, ALPINE_WATER + 90, 180, 92, { throttle: 0.75 });
  },
  params: {
    tankKg: 450,
    parTime: 300,
    scoopPoint: { x: alpineValleyX(LAKE.z) + LAKE.x, z: LAKE.z },
    fires() {
      const spots = [
        [alpineValleyX(LAKE.z + 500) + 420, LAKE.z + 500],
        [alpineValleyX(LAKE.z - 100) - 460, LAKE.z - 100],
        [alpineValleyX(LAKE.z + 1200) - 380, LAKE.z + 1200],
      ];
      const names = ['EAST SPRUCE', 'VELDEN WOOD', 'NORTH SLOPE'];
      return spots.map(([x, z], i) => ({ name: names[i], x, z, radius: 15, y: alpineHeight(x, z) }));
    },
  },
  medals: { bronze: 300, silver: 560, gold: 820 },
};
