// Lift, drag and side force from airspeed, angle of attack, flaps and gear.

import { AIR_DENSITY, GRAVITY } from '../core/units.js';
import { clamp, smoothstep } from '../core/math-utils.js';

const FLAP_LIFT = 0.26;
const FLAP_DRAG = 0.021;
const GEAR_DRAG = 0.013;

// Lift coefficient with a soft stall break past the critical angle of attack.
export function liftCoefficient(spec, alpha, flaps) {
  const linear = spec.cl0 + flaps * FLAP_LIFT + spec.clAlpha * alpha;
  const clMax = maxLiftCoefficient(spec, flaps);
  if (alpha <= spec.alphaStall) return Math.max(-0.9, linear);
  const past = smoothstep(spec.alphaStall, spec.alphaStall + 0.22, alpha);
  return clMax * (1 - 0.55 * past);
}

export function maxLiftCoefficient(spec, flaps) {
  return spec.cl0 + flaps * FLAP_LIFT + spec.clAlpha * spec.alphaStall;
}

export function dragCoefficient(spec, cl, alpha, flaps, gearDown, damage) {
  let cd = spec.cd0 + spec.inducedK * cl * cl + flaps * FLAP_DRAG;
  if (gearDown && spec.retractable) cd += GEAR_DRAG;
  if (alpha > spec.alphaStall) cd += 0.9 * (alpha - spec.alphaStall);
  cd += (1 - damage) * 0.03;
  return cd;
}

// Level-flight stall speed in m/s for the current weight and flap setting.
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
export function computeAeroForces(spec, airspeed, alpha, beta, flaps, gearDown, airframeHealth, out) {
  const q = dynamicPressure(airspeed);
  const cl = liftCoefficient(spec, alpha, flaps);
  const cd = dragCoefficient(spec, cl, alpha, flaps, gearDown, airframeHealth);
  out.lift = q * spec.wingArea * cl;
  out.drag = q * spec.wingArea * cd;
  out.side = -q * spec.wingArea * spec.sideForce * beta;
  out.cl = cl;
  out.cd = cd;
  return out;
}
