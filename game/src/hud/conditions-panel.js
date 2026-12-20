// Conditions panel beside the minimap: wind arrow and speed, sortie clock, score so far and
// the medal the score would earn now.

import { THEME, panel, text, fitText } from './hud-theme.js';
import { formatClock } from '../core/units.js';
import { medalFor, MEDAL_COLORS, nextMedalTarget } from '../mission-types/medals.js';

export function drawConditionsPanel(g, rect, view) {
  const { wind, rule, mission, state } = view;
  panel(g, rect.x, rect.y, rect.w, rect.h, 'WIND');
  const cx = rect.x + 26;
  const cy = rect.y + 43;
  g.strokeStyle = THEME.dim;
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(cx, cy, 19, 0, Math.PI * 2);
  g.stroke();
  // Arrow shows where the wind blows to, relative to the nose (up = tailwind).
  const rel = ((wind.fromDeg + 180 - state.heading) * Math.PI) / 180;
  g.save();
  g.translate(cx, cy);
  g.rotate(rel);
  g.fillStyle = THEME.cyan;
  g.beginPath();
  g.moveTo(0, -17);
  g.lineTo(6, -3);
  g.lineTo(2, -3);
  g.lineTo(2, 15);
  g.lineTo(-2, 15);
  g.lineTo(-2, -3);
  g.lineTo(-6, -3);
  g.closePath();
  g.fill();
  g.restore();
  const from = Math.round(wind.fromDeg / 10) * 10;
  text(g, wind.knots < 1 ? 'CALM' : `${from < 100 ? '0' : ''}${from}\u00b0`, rect.x + 52, rect.y + 39, 14, THEME.text);
  text(g, `${Math.round(wind.knots)} KT`, rect.x + 52, rect.y + 56, 13, THEME.cyan);

  text(g, 'TIME', rect.x + 10, rect.y + 76, 10.5, THEME.dim);
  text(g, formatClock(rule.elapsed), rect.x + rect.w - 10, rect.y + 76, 14, THEME.text, 'right');
  text(g, 'SCORE', rect.x + 10, rect.y + 94, 10.5, THEME.dim);
  text(g, `${rule.score}`, rect.x + rect.w - 10, rect.y + 95, 17, THEME.amber, 'right');
  const medal = medalFor(mission, rule.score, true);
  const next = nextMedalTarget(mission, rule.score);
  g.fillStyle = MEDAL_COLORS[medal];
  g.beginPath();
  g.arc(rect.x + 17, rect.y + 107, 6.5, 0, Math.PI * 2);
  g.fill();
  fitText(g, next ? `${next.need} TO ${next.medal.toUpperCase()}` : 'GOLD PACE', rect.x + 29, rect.y + 111, rect.w - 34, 10.5, THEME.text);
}
