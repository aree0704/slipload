// Roster grid: one small cell per sortie number, ticked in its medal colour when done, the
// current sortie outlined. More than twenty sorties wrap onto two shorter rows so every number
// stays readable.

import { THEME, text } from './hud-theme.js';
import { MEDAL_COLORS } from '../mission-types/medals.js';

export function drawRosterGrid(g, x, y, width, view) {
  const total = view.missionTotal;
  const rows = total > 20 ? 2 : 1;
  const perRow = Math.ceil(total / rows);
  const cell = Math.min(18, Math.floor((width + 2) / perRow) - 2);
  const h = rows === 1 ? 14 : 9;
  for (let i = 0; i < total; i++) {
    const number = i + 1;
    const cx = x + (i % perRow) * (cell + 2);
    const cy = y + Math.floor(i / perRow) * (h + 2);
    const medal = view.medals ? view.medals[number] : null;
    g.fillStyle = medal && medal !== 'none' ? MEDAL_COLORS[medal] : 'rgba(255,255,255,0.13)';
    g.fillRect(cx, cy, cell, h);
    if (number === view.mission.number) {
      g.strokeStyle = THEME.amber;
      g.lineWidth = 2;
      g.strokeRect(cx - 1, cy - 1, cell + 2, h + 2);
    }
    if (medal && medal !== 'none') {
      g.strokeStyle = THEME.dark;
      g.lineWidth = rows === 1 ? 2 : 1.6;
      g.beginPath();
      g.moveTo(cx + cell * 0.22, cy + h * 0.54);
      g.lineTo(cx + cell * 0.44, cy + h * 0.79);
      g.lineTo(cx + cell * 0.8, cy + h * 0.25);
      g.stroke();
    } else {
      const size = rows === 1 ? (cell >= 15 ? 9.5 : 7.5) : 8;
      text(g, `${number}`, cx + cell / 2, cy + h * 0.5 + size * 0.36, size, number === view.mission.number ? THEME.amber : THEME.dim, 'center');
    }
  }
}
