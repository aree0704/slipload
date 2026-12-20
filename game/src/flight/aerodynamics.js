// Lift, drag and side force from airspeed, angle of attack, flaps and gear, shaped by the
// handling modifiers (where the load sits, what is damaged).

import { AIR_DENSITY, GRAVITY } from '../core/units.js';
import { clamp, smoothstep } from '../core/math-utils.js';

export const FLAP_LIFT = 0.26;
const FLAP_DRAG = 0.021;
const GEAR_DRAG = 0.013;

// Lift coefficient with a soft stall break past the critical angle of attack.
export function liftCoefficient(spec, alpha, flaps, alphaStall, liftFactor) {
  const critical = alphaStall ?? spec.alphaStall;
  const factor = liftFactor ?? 1;
  const linear = spec.cl0 + flaps * FLAP_LIFT + spec.clAlpha * alpha;
  if (alpha <= critical) return Math.max(-0.9, linear) * factor;
  const clMax = spec.cl0 + flaps * FLAP_LIFT + spec.clAlpha * critical;
  const past = smoothstep(critical, critical + 0.22, alpha);
  return clMax * (1 - 0.55 * past) * factor;
}

export function maxLiftCoefficient(spec, flaps) {
  return spec.cl0 + flaps * FLAP_LIFT + spec.clAlpha * spec.alphaStall;
}

export function dragCoefficient(spec, cl, alpha, flaps, gearDown, alphaStall, dragExtra) {
  let cd = spec.cd0 + spec.inducedK * cl * cl + flaps * FLAP_DRAG + (dragExtra || 0);
  if (gearDown && spec.retractable) cd += GEAR_DRAG;
  const critical = alphaStall ?? spec.alphaStall;
  if (alpha > critical) cd += 0.9 * (alpha - critical);
  return cd;
}

// Level-flight stall speed in m/s for a mass and flap setting with an undamaged, trimmed aircraft.
export function stallSpeed(spec, flaps, mass) {
  const clMax = maxLiftCoefficient(spec, flaps);
  return Math.sqrt((2 * mass * GRAVITY) / (AIR_DENSITY * spec.wingArea * clMax));
}

export function dynamicPressure(airspeed) {
  return 0.5 * AIR_DENSITY * airspeed * airspeed;
}

// Control authority 0..1.25: surfaces bite with dynamic pressure and fade toward the stall.
export function controlAuthority(spec, airspeed) {
  const ref = spec.cornerSpeed;
  return clamp((airspeed * airspeed) / (ref * ref), 0, 1.25);
}

// Writes lift, drag and side force magnitudes for the current air-relative motion.
export function computeAeroForces(spec, airspeed, alpha, beta, flaps, gearDown, handling, out) {
  const q = dynamicPressure(airspeed);
  const cl = liftCoefficient(spec, alpha, flaps, handling.alphaStall, handling.liftFactor);
  const cd = dragCoefficient(spec, cl, alpha, flaps, gearDown, handling.alphaStall, handling.dragExtra);
  out.lift = q * spec.wingArea * cl;
  out.drag = q * spec.wingArea * cd;
  out.side = -q * spec.wingArea * spec.sideForce * beta;
  out.cl = cl;
  out.cd = cd;
  return out;
}
