// Steady wind with gusts: drifts air drops, sets up crosswind landings and bumps the ride.

import { DEG } from '../core/math-utils.js';
import { MS_TO_KT } from '../core/units.js';

// `fromDeg` is the compass direction the wind blows from, `knots` its mean speed.
export function createWind(fromDeg, knots, gustKnots) {
  const speed = knots / MS_TO_KT;
  const gust = (gustKnots || 0) / MS_TO_KT;
  const toRad = (fromDeg + 180) * DEG;
  const dirX = Math.sin(toRad);
  const dirZ = -Math.cos(toRad);
  let time = 0;
  return {
    fromDeg,
    knots,
    gustKnots: gustKnots || 0,
    update(dt) {
      time += dt;
    },
    // Wind velocity at a position: steady flow plus slow gust waves, weaker near the ground.
    at(pos, out) {
      const wave = Math.sin(time * 0.7 + pos.x * 0.002) * 0.6 + Math.sin(time * 1.9 + pos.z * 0.003) * 0.4;
      const s = speed + gust * wave;
      out.set(dirX * s, gust * 0.25 * Math.sin(time * 1.3 + pos.x * 0.004), dirZ * s);
      return out;
    },
    // Mean drift per second, for falling cargo and water.
    drift(out) {
      out.set(dirX * speed, 0, dirZ * speed);
      return out;
    },
  };
}

export function calmWind() {
  return createWind(0, 0, 0);
}

// Headwind and crosswind components in knots for a runway heading.
export function windComponents(wind, runwayHeadingDeg) {
  const angle = (wind.fromDeg - runwayHeadingDeg) * DEG;
  return { headwind: wind.knots * Math.cos(angle), crosswind: wind.knots * Math.sin(angle) };
}

export function describeWind(wind) {
  if (wind.knots < 1) return 'CALM';
  const from = Math.round(wind.fromDeg / 10) * 10;
  return `${from < 100 ? '0' : ''}${from} AT ${Math.round(wind.knots)} KT`;
}
