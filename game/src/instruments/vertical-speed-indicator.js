// Vertical speed indicator: hundreds of feet per minute, zero at nine o'clock, up to 2000 either way.

import { drawBezel, drawNeedle, drawGlass } from './gauge-face.js';
import { text } from '../hud/hud-theme.js';
import { toFeetPerMinute } from '../core/units.js';

export function drawVerticalSpeedIndicator(g, cx, cy, r, state) {
  const fpm = Math.max(-2000, Math.min(2000, toFeetPerMinute(state.verticalSpeed)));
  drawBezel(g, cx, cy, r);
  // Zero at 9 o'clock (-90 degrees); +2000 sweeps up and over to about 4 o'clock.
  const angleOf = (v) => -Math.PI / 2 + (v / 2000) * Math.PI * 0.86;
  for (let v = -2000; v <= 2000; v += 100) {
    const a = angleOf(v);
    const major = v % 500 === 0;
    g.strokeStyle = '#f3f7fb';
    g.lineWidth = major ? 2 : 1;
    g.beginPath();
    g.moveTo(cx + Math.sin(a) * r * 0.94, cy - Math.cos(a) * r * 0.94);
    g.lineTo(cx + Math.sin(a) * r * (major ? 0.78 : 0.86), cy - Math.cos(a) * r * (major ? 0.78 : 0.86));
    g.stroke();
    if (v % 1000 === 0 || Math.abs(v) === 500) {
      text(g, `${Math.abs(v) / 100}`, cx + Math.sin(a) * r * 0.6, cy - Math.cos(a) * r * 0.6 + r * 0.07, r * 0.2, '#f3f7fb', 'center');
    }
  }
  text(g, 'UP', cx - r * 0.34, cy - r * 0.16, r * 0.15, '#4ef08a', 'center');
  text(g, 'DN', cx - r * 0.34, cy + r * 0.28, r * 0.15, '#ffb02e', 'center');
  text(g, 'VS', cx + r * 0.3, cy - r * 0.08, r * 0.17, '#58e1ff', 'center');
  text(g, 'x100', cx + r * 0.3, cy + r * 0.12, r * 0.14, '#9fb6cc', 'center');
  drawNeedle(g, cx, cy, r, angleOf(fpm), fpm < -900 ? '#ff5a4f' : '#ffffff');
  drawGlass(g, cx, cy, r);
}
