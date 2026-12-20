// Altimeter: a hundreds needle and a short thousands needle over a 0 to 9 dial, with the
// altitude also shown in a small drum window.

import { drawBezel, drawTicks, drawNeedle, drawCaption, drawGlass } from './gauge-face.js';
import { text } from '../hud/hud-theme.js';
import { toFeet } from '../core/units.js';

export function drawAltimeter(g, cx, cy, r, state, elevationOffset) {
  const ft = Math.max(0, toFeet(state.pos.y - state.spec.gearHeight + (elevationOffset || 0)));
  drawBezel(g, cx, cy, r);
  drawTicks(g, cx, cy, r, 0, 10, 0.2, 5, 0, Math.PI * 2 * 0.9999);
  // The 10 and the 0 share a place; paint over the doubled numeral with the caption.
  drawCaption(g, cx, cy, r, 'ALT', 'x100 FT');
  g.fillStyle = '#06101f';
  g.fillRect(cx - r * 0.34, cy - r * 0.42, r * 0.68, r * 0.24);
  text(g, `${Math.round(ft / 10) * 10}`, cx, cy - r * 0.24, r * 0.2, '#ffc53d', 'center');
  drawNeedle(g, cx, cy, r, ((ft / 10000) % 1) * Math.PI * 2, '#ffc53d', 0.5);
  drawNeedle(g, cx, cy, r, ((ft / 1000) % 1) * Math.PI * 2, '#ffffff', 0.84);
  drawGlass(g, cx, cy, r);
}
