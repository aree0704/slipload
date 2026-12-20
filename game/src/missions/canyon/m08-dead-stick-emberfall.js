// Sortie 8, Emberfall Canyon: the engine quits six seconds in, south of Emberfall with a full
// load. Glide to the strip; the reach readout says whether the freight lets you make it, and the
// decision card offers the crates over the side to stretch the glide.

import { approachStart } from '../spawn-helpers.js';

export const deadStickEmberfall = {
  id: 'dead-stick-emberfall',
  number: 8,
  name: 'DEAD STICK',
  region: 'canyon',
  type: 'engineOut',
  airframe: 'dunlin',
  brief: 'Oil pressure is falling and the engine will not last. Emberfall Strip is ahead and below. Hold best glide, about 65 kt, and watch the reach readout: if it says short, the crates go.',
  objective: 'Engine failure: glide the load onto Emberfall Strip',
  wind: { from: 330, knots: 4, gust: 1 },
  fuelFraction: 0.5,
  cargo: { mass: 290, crates: 6 },
  start(world) {
    const s = approachStart(world, 'emberfall', 3400, 78, { throttle: 0.6 });
    s.y += 300;
    return s;
  },
  params: {
    strip: 'emberfall',
    failAfter: 6,
    glideRatio: 9,
  },
  medals: { bronze: 200, silver: 340, gold: 460 },
};
