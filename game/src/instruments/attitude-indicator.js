// Attitude indicator: the artificial horizon. Sky over ground rolls with bank and slides with
// pitch behind a fixed aircraft symbol, with a pitch ladder and a bank scale.

import { drawBezel, drawGlass } from './gauge-face.js';
import { text } from '../hud/hud-theme.js';

export function drawAttitudeIndicator(g, cx, cy, r, state) {
  drawBezel(g, cx, cy, r);
  const pitchPx = (r * 0.9) / 0.5;
  g.save();
  g.beginPath();
  g.arc(cx, cy, r * 0.93, 0, Math.PI * 2);
  g.clip();
  g.translate(cx, cy);
  g.rotate(-state.bank);
  const offset = Math.max(-r * 0.8, Math.min(r * 0.8, state.pitch * pitchPx));
  g.fillStyle = '#3d9be9';
  g.fillRect(-r * 2, -r * 3 + offset, r * 4, r * 3);
  g.fillStyle = '#b8743a';
  g.fillRect(-r * 2, offset, r * 4, r * 3);
  g.strokeStyle = '#ffffff';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-r * 2, offset);
  g.lineTo(r * 2, offset);
  g.stroke();
  // Pitch ladder every 10 degrees.
  g.lineWidth = 1.2;
  for (let deg = -30; deg <= 30; deg += 10) {
    if (deg === 0) continue;
    const y = offset - ((deg * Math.PI) / 180) * pitchPx;
    const half = r * (Math.abs(deg) === 20 ? 0.26 : 0.16);
    g.beginPath();
    g.moveTo(-half, y);
    g.lineTo(half, y);
    g.stroke();
    text(g, `${Math.abs(deg)}`, half + r * 0.04, y + r * 0.05, r * 0.14, '#ffffff');
  }
  g.restore();
  // Bank scale and pointer.
  g.save();
  g.translate(cx, cy);
  g.strokeStyle = '#ffffff';
  g.lineWidth = 1.5;
  for (const deg of [-60, -30, -15, 0, 15, 30, 60]) {
    const a = (deg * Math.PI) / 180;
    g.beginPath();
    g.moveTo(Math.sin(a) * r * 0.93, -Math.cos(a) * r * 0.93);
    g.lineTo(Math.sin(a) * r * (deg % 30 === 0 ? 0.8 : 0.86), -Math.cos(a) * r * (deg % 30 === 0 ? 0.8 : 0.86));
    g.stroke();
  }
  g.rotate(-state.bank);
  g.fillStyle = '#ffc53d';
  g.beginPath();
  g.moveTo(0, -r * 0.8);
  g.lineTo(-r * 0.07, -r * 0.68);
  g.lineTo(r * 0.07, -r * 0.68);
  g.closePath();
  g.fill();
  g.restore();
  // Fixed aircraft symbol.
  g.strokeStyle = '#ffc53d';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(cx - r * 0.5, cy);
  g.lineTo(cx - r * 0.18, cy);
  g.lineTo(cx - r * 0.09, cy + r * 0.09);
  g.moveTo(cx + r * 0.5, cy);
  g.lineTo(cx + r * 0.18, cy);
  g.lineTo(cx + r * 0.09, cy + r * 0.09);
  g.stroke();
  g.fillStyle = '#ffc53d';
  g.beginPath();
  g.arc(cx, cy, r * 0.045, 0, Math.PI * 2);
  g.fill();
  drawGlass(g, cx, cy, r);
}
