// Sortie 10, Corallin Coast: a dive boat has sunk off the outer reef. Three swimmers somewhere in
// the blue; each fires a flare when they hear an engine. Four rafts in the back of the Skimmer,
// loose like any freight.

import { coastShoreX } from '../../regions/coast/coast-heights.js';
import { airStart } from '../spawn-helpers.js';

export const reefRescue = {
  id: 'reef-rescue',
  number: 10,
  name: 'OUTER REEF RESCUE',
  region: 'coast',
  type: 'seaRescue',
  airframe: 'skimmer',
  brief: 'The Marisol went down past the reef. Three divers in the water, flares in their vests. Search outside the surf line, then drop a raft close enough for them to swim to it: forty metres at most.',
  objective: 'Find 3 swimmers by flare and drop each a raft',
  wind: { from: 80, knots: 8, gust: 2 },
  fuelFraction: 0.7,
  cargo: { mass: 160, crates: 4 },
  start() {
    return airStart(null, coastShoreX(1900) + 500, 1900, 110, 2, 95, { throttle: 0.7 });
  },
  params: {
    parTime: 260,
    searchArea: { x: coastShoreX(300) + 1000, z: 300 },
    swimmers() {
      return [
        { name: 'DIVER 1', x: coastShoreX(1000) + 820, z: 1000 },
        { name: 'DIVER 2', x: coastShoreX(200) + 1150, z: 200 },
        { name: 'DIVER 3', x: coastShoreX(-700) + 900, z: -700 },
      ];
    },
  },
  medals: { bronze: 300, silver: 560, gold: 800 },
};
