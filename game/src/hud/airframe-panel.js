// Airframe panel: a top-view silhouette of the aircraft tinted by the health of each part, and
// beside each damaged part what it is doing to the handling.

import { THEME, panel, text, fitText, healthColor } from './hud-theme.js';
import { PARTS, PART_LABELS } from '../flight/damage-model.js';
import { partEffect } from '../flight/handling-modifiers.js';

export function silhouette(g, cx, cy, s, health, twin, floats) {
  const col = (part) => healthColor(health[part]);
  g.lineWidth = 1.2;
  g.strokeStyle = 'rgba(6,16,31,0.9)';
  function shape(part, points) {
    g.fillStyle = col(part);
    g.beginPath();
    g.moveTo(cx + points[0] * s, cy + points[1] * s);
    for (let i = 2; i < points.length; i += 2) g.lineTo(cx + points[i] * s, cy + points[i + 1] * s);
    g.closePath();
    g.fill();
    g.stroke();
  }
  shape('leftWing', [-0.5, -1.2, -5.6, -0.9, -5.6, 0.3, -0.5, 0.6]);
  shape('rightWing', [0.5, -1.2, 5.6, -0.9, 5.6, 0.3, 0.5, 0.6]);
  shape('tail', [-2.0, 3.9, 2.0, 3.9, 2.0, 4.8, 0.3, 5.0, -0.3, 5.0, -2.0, 4.8]);
  shape('airframe', [-0.62, -1.9, 0.62, -1.9, 0.66, 1.2, 0.2, 5.0, -0.2, 5.0, -0.66, 1.2]);
  if (twin) {
    shape('engine', [-2.6, -2.3, -1.7, -2.3, -1.7, -0.4, -2.6, -0.4]);
    shape('engine', [1.7, -2.3, 2.6, -2.3, 2.6, -0.4, 1.7, -0.4]);
  } else {
    shape('engine', [-0.55, -3.0, 0.55, -3.0, 0.62, -1.9, -0.62, -1.9]);
  }
  if (floats) {
    shape('gear', [-1.7, -2.2, -1.1, -2.2, -1.1, 2.6, -1.7, 2.6]);
    shape('gear', [1.1, -2.2, 1.7, -2.2, 1.7, 2.6, 1.1, 2.6]);
  } else {
    shape('gear', [-1.6, -0.9, -1.1, -0.9, -1.1, -0.2, -1.6, -0.2]);
    shape('gear', [1.1, -0.9, 1.6, -0.9, 1.6, -0.2, 1.1, -0.2]);
  }
}

export function drawAirframePanel(g, rect, state) {
  const health = state.health;
  let worst = 1;
  for (const part of PARTS) worst = Math.min(worst, health[part]);
  panel(g, rect.x, rect.y, rect.w, rect.h, 'AIRFRAME', worst < 0.6 ? THEME.bad : worst < 0.9 ? THEME.amber : null);
  text(g, state.spec.name, rect.x + rect.w - 10, rect.y + 18, 11, THEME.dim, 'right');
  silhouette(g, rect.x + 60, rect.y + 86, 8.6, health, state.spec.engines > 1, state.spec.floats);
  const x = rect.x + 122;
  let y = rect.y + 38;
  for (const part of PARTS) {
    const value = health[part];
    const color = healthColor(value);
    text(g, PART_LABELS[part], x, y, 11, THEME.text);
    text(g, `${Math.round(value * 100)}%`, x + 102, y, 11.5, color, 'right');
    g.fillStyle = 'rgba(255,255,255,0.14)';
    g.fillRect(x + 107, y - 8, 56, 7);
    g.fillStyle = color;
    g.fillRect(x + 107, y - 8, 56 * value, 7);
    y += 12;
    const effect = partEffect(part, value, state.handling);
    if (effect) {
      fitText(g, `\u2192 ${effect}`, x + 6, y, 160, 10.5, color);
      y += 12;
    } else {
      y += 3;
    }
  }
}
