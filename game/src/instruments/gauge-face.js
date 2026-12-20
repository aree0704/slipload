// The shared face of a round analogue gauge: bezel, lit dial, tick marks, numerals, coloured
// arcs and a needle with a hub. Each instrument composes these.

import { THEME, text } from '../hud/hud-theme.js';

const DIAL = '#0d1a2b';
const LIT = '#f3f7fb';

export function drawBezel(g, cx, cy, r) {
  const grad = g.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r * 1.08);
  grad.addColorStop(0, '#6f7f92');
  grad.addColorStop(1, '#27323f');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(cx, cy, r * 1.07, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = DIAL;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fill();
  // A faint glow so the dial reads as lit.
  const glow = g.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
  glow.addColorStop(0, 'rgba(110, 200, 255, 0.16)');
  glow.addColorStop(1, 'rgba(110, 200, 255, 0)');
  g.fillStyle = glow;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fill();
}

// Angle on the dial for a value: sweep runs clockwise from startAngle to endAngle (radians,
// 0 = up).
export function dialAngle(value, min, max, startAngle, endAngle) {
  const t = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return startAngle + (endAngle - startAngle) * t;
}

export function drawTicks(g, cx, cy, r, min, max, step, majorEvery, startAngle, endAngle, numeralScale) {
  const count = Math.round((max - min) / step);
  for (let i = 0; i <= count; i++) {
    const value = min + i * step;
    const a = dialAngle(value, min, max, startAngle, endAngle);
    const major = i % majorEvery === 0;
    const sx = Math.sin(a);
    const sy = -Math.cos(a);
    g.strokeStyle = LIT;
    g.lineWidth = major ? 2 : 1;
    g.beginPath();
    g.moveTo(cx + sx * r * 0.94, cy + sy * r * 0.94);
    g.lineTo(cx + sx * r * (major ? 0.78 : 0.85), cy + sy * r * (major ? 0.78 : 0.85));
    g.stroke();
    if (major) text(g, `${Math.round(value * (numeralScale || 1))}`, cx + sx * r * 0.6, cy + sy * r * 0.6 + r * 0.08, r * 0.21, LIT, 'center');
  }
}

export function drawArc(g, cx, cy, r, from, to, min, max, startAngle, endAngle, color) {
  const a0 = dialAngle(from, min, max, startAngle, endAngle) - Math.PI / 2;
  const a1 = dialAngle(to, min, max, startAngle, endAngle) - Math.PI / 2;
  g.strokeStyle = color;
  g.lineWidth = r * 0.07;
  g.beginPath();
  g.arc(cx, cy, r * 0.95, a0, a1);
  g.stroke();
}

export function drawNeedle(g, cx, cy, r, angle, color, length) {
  const len = (length || 0.82) * r;
  g.save();
  g.translate(cx, cy);
  g.rotate(angle);
  g.fillStyle = color || '#ffffff';
  g.beginPath();
  g.moveTo(-r * 0.045, r * 0.16);
  g.lineTo(-r * 0.03, -len * 0.8);
  g.lineTo(0, -len);
  g.lineTo(r * 0.03, -len * 0.8);
  g.lineTo(r * 0.045, r * 0.16);
  g.closePath();
  g.fill();
  g.restore();
  g.fillStyle = '#c9d3dd';
  g.beginPath();
  g.arc(cx, cy, r * 0.085, 0, Math.PI * 2);
  g.fill();
}

export function drawCaption(g, cx, cy, r, caption, unit) {
  text(g, caption, cx, cy + r * 0.36, r * 0.17, THEME.cyan, 'center');
  if (unit) text(g, unit, cx, cy + r * 0.54, r * 0.15, '#9fb6cc', 'center');
}

export function drawGlass(g, cx, cy, r) {
  g.strokeStyle = 'rgba(255,255,255,0.22)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(cx, cy, r * 0.9, Math.PI * 1.15, Math.PI * 1.55);
  g.stroke();
}
