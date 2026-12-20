// The hangar: the four airframes by id, in the order the mission board lists them.

import { dunlinBushPlane } from './specs/dunlin-bush-plane.js';
import { skimmerFloatplane } from './specs/skimmer-floatplane.js';
import { heronTwin } from './specs/heron-twin.js';
import { tansyCropDuster } from './specs/tansy-crop-duster.js';
import { stallSpeed } from '../flight/aerodynamics.js';
import { toKnots } from '../core/units.js';

export const AIRFRAMES = [dunlinBushPlane, skimmerFloatplane, heronTwin, tansyCropDuster];

export function airframeById(id) {
  return AIRFRAMES.find((a) => a.id === id) || AIRFRAMES[0];
}

// Headline numbers shown on the airframe cards of the mission board.
export function airframeFigures(spec) {
  const vs = toKnots(stallSpeed(spec, 0, spec.mass));
  const top = toKnots(Math.cbrt((0.8 * spec.enginePower) / (0.5 * 1.225 * spec.wingArea * (spec.cd0 + 0.004))));
  const enduranceMin = spec.fuelCapacity / (spec.fuelBurnIdle + (spec.fuelBurnFull - spec.fuelBurnIdle) * 0.6) / 60;
  return {
    stallKt: Math.round(vs),
    cruiseKt: Math.round(top * 0.88),
    enduranceMin: Math.round(enduranceMin),
    cargo: spec.cargoSlots,
  };
}
