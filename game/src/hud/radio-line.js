// Radio line: the dispatcher's small portrait drawn in code, her name, and what she just said.

import { THEME, text, roundRect, fitText } from './hud-theme.js';

// Odalys: headset, dark bob, orange company jacket collar. Drawn in a 28 px circle.
export function drawDispatcherPortrait(g, cx, cy, r, talking, time) {
  g.save();
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fillStyle = '#2f6fa8';
  g.fill();
  g.clip();
  g.fillStyle = '#ff7a2a';
  g.fillRect(cx - r, cy + r * 0.52, r * 2, r);
  g.fillStyle = '#3a2418';
  g.beginPath();
  g.arc(cx, cy - r * 0.08, r * 0.66, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#e8b48a';
  g.beginPath();
  g.ellipse(cx, cy + r * 0.06, r * 0.44, r * 0.52, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#3a2418';
  g.fillRect(cx - r * 0.5, cy - r * 0.6, r, r * 0.34);
  g.fillStyle = '#1b2430';
  g.fillRect(cx - r * 0.2, cy - r * 0.02, r * 0.1, r * 0.1);
  g.fillRect(cx + r * 0.1, cy - r * 0.02, r * 0.1, r * 0.1);
  const mouth = talking ? 0.1 + 0.08 * Math.abs(Math.sin(time * 14)) : 0.04;
  g.fillStyle = '#8a3b32';
  g.fillRect(cx - r * 0.14, cy + r * 0.28, r * 0.28, r * mouth);
  g.restore();
  // Headset band and microphone.
  g.strokeStyle = '#dfe7ee';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, cy - r * 0.05, r * 0.72, Math.PI * 1.05, Math.PI * 1.95);
  g.stroke();
  g.fillStyle = '#dfe7ee';
  g.fillRect(cx - r * 0.82, cy - r * 0.12, r * 0.2, r * 0.36);
  g.beginPath();
  g.moveTo(cx - r * 0.72, cy + r * 0.2);
  g.lineTo(cx - r * 0.25, cy + r * 0.42);
  g.stroke();
  g.strokeStyle = talking ? THEME.good : THEME.panelEdge;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.stroke();
}

export function drawRadioLine(g, rect, radio, time) {
  const line = radio.line();
  if (!line) return;
  g.globalAlpha = line.fresh ? 1 : 0.6;
  roundRect(g, rect.x, rect.y, rect.w, rect.h, 17);
  g.fillStyle = 'rgba(9, 24, 44, 0.72)';
  g.fill();
  drawDispatcherPortrait(g, rect.x + 18, rect.y + rect.h / 2, 15, line.fresh, time);
  text(g, `${radio.name}:`, rect.x + 40, rect.y + 22, 12, THEME.cyan);
  fitText(g, `\u201c${line.text}\u201d`, rect.x + 104, rect.y + 22, rect.w - 116, 13.5, THEME.text);
  g.globalAlpha = 1;
}
