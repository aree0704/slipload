// Heading indicator: a compass card that turns under a fixed lubber line and aircraft symbol,
// with a magenta bug at the bearing to the next target.

import { drawBezel, drawGlass } from './gauge-face.js';
import { text } from '../hud/hud-theme.js';

const LABELS = { 0: 'N', 3: '3', 6: '6', 9: 'E', 12: '12', 15: '15', 18: 'S', 21: '21', 24: '24', 27: 'W', 30: '30', 33: '33' };

export function drawHeadingIndicator(g, cx, cy, r, heading, bugBearing) {
  drawBezel(g, cx, cy, r);
  g.save();
  g.translate(cx, cy);
  g.rotate((-heading * Math.PI) / 180);
  for (let d = 0; d < 360; d += 10) {
    const a = (d * Math.PI) / 180;
    const major = d % 30 === 0;
    g.strokeStyle = '#f3f7fb';
    g.lineWidth = major ? 2 : 1;
    g.beginPath();
    g.moveTo(Math.sin(a) * r * 0.94, -Math.cos(a) * r * 0.94);
    g.lineTo(Math.sin(a) * r * (major ? 0.8 : 0.86), -Math.cos(a) * r * (major ? 0.8 : 0.86));
    g.stroke();
    if (major) {
      g.save();
      g.rotate(a);
      text(g, LABELS[d / 10], 0, -r * 0.58, r * 0.2, d % 90 === 0 ? '#ffc53d' : '#f3f7fb', 'center');
      g.restore();
    }
  }
  if (bugBearing !== null && bugBearing !== undefined) {
    g.rotate((bugBearing * Math.PI) / 180);
    g.fillStyle = '#ff4fb0';
    g.fillRect(-r * 0.09, -r * 0.99, r * 0.18, r * 0.12);
  }
  g.restore();
  // Fixed aircraft symbol and lubber line.
  g.strokeStyle = '#ffc53d';
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(cx, cy - r * 0.3);
  g.lineTo(cx, cy + r * 0.26);
  g.moveTo(cx - r * 0.26, cy);
  g.lineTo(cx + r * 0.26, cy);
  g.moveTo(cx - r * 0.1, cy + r * 0.22);
  g.lineTo(cx + r * 0.1, cy + r * 0.22);
  g.stroke();
  g.fillStyle = '#ffc53d';
  g.beginPath();
  g.moveTo(cx, cy - r * 0.8);
  g.lineTo(cx - r * 0.07, cy - r * 0.95);
  g.lineTo(cx + r * 0.07, cy - r * 0.95);
  g.closePath();
  g.fill();
  drawGlass(g, cx, cy, r);
}
