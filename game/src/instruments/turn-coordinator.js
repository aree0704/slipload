// Turn coordinator: a small aircraft that banks with the rate of turn against the standard-rate
// marks, and the slip ball in its tube underneath.

import { drawBezel, drawGlass } from './gauge-face.js';
import { text } from '../hud/hud-theme.js';

export function drawTurnCoordinator(g, cx, cy, r, state) {
  drawBezel(g, cx, cy, r);
  // Rate of turn from bank and speed: standard rate is 3 degrees per second.
  const speed = Math.max(state.airspeed, 15);
  const turnRate = state.onGround ? 0 : (9.81 * Math.tan(state.bank)) / speed;
  const tilt = Math.max(-0.7, Math.min(0.7, (turnRate / 0.0524) * 0.35));
  g.strokeStyle = '#f3f7fb';
  g.lineWidth = 2;
  for (const a of [-0.35, 0, 0.35]) {
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(cx + side * Math.cos(a) * r * 0.92, cy + side * Math.sin(a) * side * r * 0.92);
      g.lineTo(cx + side * Math.cos(a) * r * 0.78, cy + side * Math.sin(a) * side * r * 0.78);
      g.stroke();
    }
  }
  text(g, 'L', cx - r * 0.6, cy + r * 0.42, r * 0.2, '#f3f7fb', 'center');
  text(g, 'R', cx + r * 0.6, cy + r * 0.42, r * 0.2, '#f3f7fb', 'center');
  g.save();
  g.translate(cx, cy - r * 0.05);
  g.rotate(tilt);
  g.fillStyle = '#ffffff';
  g.fillRect(-r * 0.62, -r * 0.035, r * 1.24, r * 0.07);
  g.fillRect(-r * 0.035, -r * 0.3, r * 0.07, r * 0.3);
  g.fillRect(-r * 0.17, -r * 0.3, r * 0.34, r * 0.05);
  g.beginPath();
  g.arc(0, 0, r * 0.1, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // Slip ball: sideslip pushes the ball out of its cage.
  const tubeY = cy + r * 0.62;
  g.fillStyle = '#e9eef3';
  g.fillRect(cx - r * 0.45, tubeY - r * 0.1, r * 0.9, r * 0.2);
  g.strokeStyle = '#0d1a2b';
  g.lineWidth = 1.5;
  g.strokeRect(cx - r * 0.11, tubeY - r * 0.1, r * 0.22, r * 0.2);
  const ball = Math.max(-0.34, Math.min(0.34, state.beta * 2.4 + state.handling.rollPull * 1.2));
  g.fillStyle = '#10151c';
  g.beginPath();
  g.arc(cx + ball * r, tubeY, r * 0.085, 0, Math.PI * 2);
  g.fill();
  text(g, 'TURN', cx, cy - r * 0.52, r * 0.16, '#58e1ff', 'center');
  drawGlass(g, cx, cy, r);
}
