// Sortie 12, Corallin Coast: map the reef for the harbour master. Six frames along the reef
// line at 500 ft, heading 350, with a sea breeze across the line pushing you off it.

import { coastShoreX } from '../../regions/coast/coast-heights.js';
import { airStart } from '../spawn-helpers.js';

const FRAME_ZS = [1700, 1100, 500, -100, -700, -1300];
const OFFSHORE = 320;
const ALTITUDE = 150;

export const reefSurvey = {
  id: 'reef-survey',
  number: 12,
  name: 'REEF SURVEY',
  region: 'coast',
  type: 'photoSurvey',
  airframe: 'dunlin',
  brief: 'Six frames along the reef for the new chart: heading 350, 500 ft, wings level. The breeze is across the line, so crab into it, and do not let the survey crates walk while you correct.',
  objective: 'Six sharp frames along the reef line',
  wind: { from: 80, knots: 10, gust: 3 },
  fuelFraction: 0.7,
  cargo: { mass: 200, crates: 5 },
  start() {
    return airStart(null, coastShoreX(2600) + OFFSHORE, 2600, ALTITUDE, 350, 100, { throttle: 0.68 });
  },
  params: {
    headingTolerance: 10,
    altitudeTolerance: 25,
    bankTolerance: 10,
    radius: 100,
    waypoints() {
      return FRAME_ZS.map((z) => ({ x: coastShoreX(z) + OFFSHORE, z, altitude: ALTITUDE, heading: 350 }));
    },
  },
  medals: { bronze: 350, silver: 620, gold: 900 },
};
