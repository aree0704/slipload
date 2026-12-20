// Roster grid: one small cell per sortie number, ticked in its medal colour when done, the
// current sortie outlined.

import { THEME, text } from './hud-theme.js';
import { MEDAL_COLORS } from '../mission-types/medals.js';

export function drawRosterGrid(g, x, y, width, view) {
  const total = view.missionTotal;
  const cell = Math.min(18, Math.floor((width + 2) / total) - 2);
  for (let i = 0; i < total; i++) {
    const number = i + 1;
    const cx = x + i * (cell + 2);
    const medal = view.medals ? view.medals[number] : null;
    g.fillStyle = medal && medal !== 'none' ? MEDAL_COLORS[medal] : 'rgba(255,255,255,0.13)';
    g.fillRect(cx, y, cell, 14);
    if (number === view.mission.number) {
      g.strokeStyle = THEME.amber;
      g.lineWidth = 2;
      g.strokeRect(cx - 1, y - 1, cell + 2, 16);
    }
    if (medal && medal !== 'none') {
      g.strokeStyle = THEME.dark;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(cx + cell * 0.22, y + 7.5);
      g.lineTo(cx + cell * 0.44, y + 11);
      g.lineTo(cx + cell * 0.8, y + 3.5);
      g.stroke();
    } else {
      text(g, `${number}`, cx + cell / 2, y + 11, cell >= 15 ? 9.5 : 7.5, number === view.mission.number ? THEME.amber : THEME.dim, 'center');
    }
  }
}
