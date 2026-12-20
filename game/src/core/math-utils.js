// Small scalar helpers shared by the flight model, terrain generators and HUD.

export const DEG = Math.PI / 180;
export const TAU = Math.PI * 2;

export function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

export function clamp01(value) {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function remap(x, inLow, inHigh, outLow, outHigh) {
  return outLow + (outHigh - outLow) * clamp01((x - inLow) / (inHigh - inLow));
}

// Signed smallest difference a - b between two angles in radians, in -PI..PI.
export function angleDelta(a, b) {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

export function wrapDegrees(deg) {
  const d = deg % 360;
  return d < 0 ? d + 360 : d;
}

// Frame-rate independent approach of `current` toward `target`.
export function damp(current, target, rate, dt) {
  return current + (target - current) * (1 - Math.exp(-rate * dt));
}

export function moveToward(current, target, maxStep) {
  if (current < target) return Math.min(target, current + maxStep);
  return Math.max(target, current - maxStep);
}

// Compass heading in degrees (0 = north = -Z, 90 = east = +X) of a horizontal direction.
export function headingOf(dx, dz) {
  return wrapDegrees(Math.atan2(dx, -dz) / DEG);
}

export function distance2d(ax, az, bx, bz) {
  return Math.hypot(ax - bx, az - bz);
}

export function pad3(n) {
  const v = Math.round(n) % 360;
  return v < 10 ? `00${v}` : v < 100 ? `0${v}` : `${v}`;
}
