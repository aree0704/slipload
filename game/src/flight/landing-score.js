// Scores a touchdown: sink rate, distance from the centreline, speed over the stall, and alignment.

import { toFeetPerMinute, toKnots } from '../core/units.js';
import { clamp01 } from '../core/math-utils.js';

export const LANDING_GRADES = [
  { name: 'GREASER', min: 90 },
  { name: 'SMOOTH', min: 75 },
  { name: 'FIRM', min: 55 },
  { name: 'HARD', min: 30 },
  { name: 'ROUGH', min: 0 },
];

// Where a point sits relative to a strip: metres along its axis from the centre and across it.
// Called every step and every HUD frame, so it fills one reused object (or `out`): read the
// fields straight away rather than keeping the object.
const STRIP_COORDS = { along: 0, across: 0 };

export function stripCoordinates(strip, x, z, out) {
  const rad = (strip.heading * Math.PI) / 180;
  const ax = Math.sin(rad);
  const az = -Math.cos(rad);
  const dx = x - strip.x;
  const dz = z - strip.z;
  const c = out || STRIP_COORDS;
  c.along = dx * ax + dz * az;
  c.across = dx * -az + dz * ax;
  return c;
}

export function isOnStrip(strip, x, z, margin) {
  const c = stripCoordinates(strip, x, z);
  const m = margin || 0;
  return Math.abs(c.along) <= strip.length / 2 + m && Math.abs(c.across) <= strip.width / 2 + m;
}

// Returns the scored breakdown of a touchdown record written by the ground contact code.
export function scoreLanding(touchdown, spec) {
  const fpm = toFeetPerMinute(touchdown.sink);
  const ratePoints = Math.round(40 * clamp01(1 - (fpm - 80) / 520));
  let centrePoints = 0;
  let alignPoints = 0;
  if (touchdown.strip) {
    const half = touchdown.strip.width / 2;
    centrePoints = Math.round(30 * clamp01(1 - Math.abs(touchdown.across) / half));
    alignPoints = Math.round(10 * clamp01(1 - Math.abs(touchdown.headingError) / 15));
  }
  const overStall = touchdown.speed / touchdown.stallSpeed;
  const speedPoints = Math.round(20 * clamp01(1 - Math.abs(overStall - 1.15) / 0.45));
  const total = ratePoints + centrePoints + speedPoints + alignPoints;
  let grade = LANDING_GRADES[LANDING_GRADES.length - 1].name;
  for (const g of LANDING_GRADES) {
    if (total >= g.min) {
      grade = g.name;
      break;
    }
  }
  return {
    total,
    grade,
    ratePoints,
    centrePoints,
    speedPoints,
    alignPoints,
    fpm: Math.round(fpm),
    speedKt: Math.round(toKnots(touchdown.speed)),
    centreOffset: touchdown.strip ? Math.abs(touchdown.across) : null,
    onStrip: !!touchdown.strip,
    surface: touchdown.surface,
    stripName: touchdown.strip ? touchdown.strip.name : spec.floats && touchdown.surface === 'water' ? 'open water' : 'off strip',
  };
}

export function landingHeadline(score) {
  const where = score.onStrip ? `${score.stripName}` : score.stripName.toUpperCase();
  return `${score.grade} LANDING  ${score.fpm} FPM  ${where}`;
}
