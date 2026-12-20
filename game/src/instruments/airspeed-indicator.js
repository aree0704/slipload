// Airspeed indicator: knots on a round dial with the white flap arc, green normal arc, a red
// line at never-exceed and a red bug at the stall speed for the current load.

import { drawBezel, drawTicks, drawArc, drawNeedle, drawCaption, drawGlass, dialAngle } from './gauge-face.js';
import { toKnots } from '../core/units.js';

const START = 0.25;
const END = Math.PI * 1.85;

export function drawAirspeedIndicator(g, cx, cy, r, state) {
  const max = Math.ceil((toKnots(state.spec.neverExceed) + 20) / 20) * 20;
  const kt = toKnots(state.airspeed);
  const stall = toKnots(state.handling.stallSpeed);
  drawBezel(g, cx, cy, r);
  drawArc(g, cx, cy, r, stall * 0.9, stall * 1.7, 0, max, START, END, '#f3f7fb');
  drawArc(g, cx, cy, r * 0.93, stall, toKnots(state.spec.neverExceed) * 0.85, 0, max, START, END, '#4ef08a');
  drawArc(g, cx, cy, r * 0.93, toKnots(state.spec.neverExceed) * 0.85, toKnots(state.spec.neverExceed), 0, max, START, END, '#ffc53d');
  // Numerals every 40 kt: at 20 kt they crowd each other on a small dial.
  drawTicks(g, cx, cy, r, 0, max, 10, 4, START, END);
  // Stall bug.
  const a = dialAngle(stall, 0, max, START, END);
  g.fillStyle = '#ff5a4f';
  g.beginPath();
  g.arc(cx + Math.sin(a) * r * 0.95, cy - Math.cos(a) * r * 0.95, r * 0.07, 0, Math.PI * 2);
  g.fill();
  drawCaption(g, cx, cy, r, 'AIRSPEED', 'KT');
  drawNeedle(g, cx, cy, r, dialAngle(kt, 0, max, START, END), '#ffffff');
  drawGlass(g, cx, cy, r);
}
