// Compass tape (top centre): a sliding heading scale with cardinal letters, the large heading
// readout in a box, and a bug showing the bearing to the next target.

import { THEME, panel, text } from './hud-theme.js';
import { pad3 } from '../core/math-utils.js';

const CARDINALS = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
const PX_PER_DEG = 3.4;

export function drawCompassTape(g, rect, heading, targetBearing) {
  panel(g, rect.x, rect.y, rect.w, rect.h);
  const cx = rect.x + rect.w / 2;
  g.save();
  g.beginPath();
  g.rect(rect.x + 4, rect.y + 2, rect.w - 8, rect.h - 4);
  g.clip();
  const first = Math.floor((heading - 70) / 5) * 5;
  for (let d = first; d <= heading + 70; d += 5) {
    const x = cx + (d - heading) * PX_PER_DEG;
    const deg = ((d % 360) + 360) % 360;
    const major = deg % 15 === 0;
    g.fillStyle = major ? THEME.text : THEME.dim;
    g.fillRect(x - 0.75, rect.y + rect.h - (major ? 13 : 7), 1.5, major ? 11 : 5);
    if (CARDINALS[deg] !== undefined) text(g, CARDINALS[deg], x, rect.y + 17, 14, THEME.amber, 'center');
    else if (deg % 30 === 0) text(g, pad3(deg), x, rect.y + 16, 10.5, THEME.dim, 'center');
  }
  if (targetBearing !== null && targetBearing !== undefined) {
    let diff = ((targetBearing - heading + 540) % 360) - 180;
    const clamped = Math.max(-58, Math.min(58, diff));
    const bx = cx + clamped * PX_PER_DEG;
    g.fillStyle = '#ff4fb0';
    g.beginPath();
    g.moveTo(bx, rect.y + rect.h - 3);
    g.lineTo(bx - 7, rect.y + rect.h - 15);
    g.lineTo(bx + 7, rect.y + rect.h - 15);
    g.closePath();
    g.fill();
  }
  g.restore();
  // Boxed current heading.
  g.fillStyle = THEME.dark;
  g.fillRect(cx - 52, rect.y + rect.h - 4, 104, 26);
  g.strokeStyle = THEME.amber;
  g.lineWidth = 2;
  g.strokeRect(cx - 52, rect.y + rect.h - 4, 104, 26);
  text(g, `HDG ${pad3(heading)}`, cx, rect.y + rect.h + 16, 19, THEME.text, 'center');
  g.fillStyle = THEME.amber;
  g.beginPath();
  g.moveTo(cx, rect.y + rect.h - 4);
  g.lineTo(cx - 6, rect.y + rect.h - 13);
  g.lineTo(cx + 6, rect.y + rect.h - 13);
  g.closePath();
  g.fill();
}
