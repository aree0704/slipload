// Mission panel (top left): sortie number of total, name, stage, objective, the type's counter
// with progress dots, distance to the next target, the streak tag and the roster grid.

import { THEME, panel, text, fitText, pill } from './hud-theme.js';
import { drawRosterGrid } from './roster-grid.js';
import { formatDistance } from '../core/units.js';

const DOT_COLORS = { hit: THEME.good, miss: THEME.bad, next: THEME.amber, todo: 'rgba(255,255,255,0.28)' };

export function drawMissionPanel(g, rect, view) {
  const { mission, rule, state, region } = view;
  panel(g, rect.x, rect.y, rect.w, rect.h);
  const x = rect.x + 10;
  let y = rect.y + 18;
  const number = mission.number < 10 ? `0${mission.number}` : `${mission.number}`;
  text(g, `SORTIE ${number} / ${view.missionTotal}`, x, y, 12, THEME.cyan);
  fitText(g, view.typeInfo.label, rect.x + rect.w - 10, y, 106, 11, THEME.amber, 'right');
  y += 22;
  fitText(g, mission.name, x, y, rect.w - 20, 20, THEME.text);
  y += 15;
  text(g, region.name, x, y, 11, THEME.dim);
  y += 17;
  fitText(g, mission.objective.toUpperCase(), x, y, rect.w - 20, 11.5, THEME.text);

  const p = rule.panel(state);
  y += 26;
  fitText(g, `${p.counterLabel} ${p.done} / ${p.total}`, x, y, p.tag ? 125 : rect.w - 18, 20, THEME.amber);
  if (p.tag) pill(g, rect.x + rect.w - 100, y - 17, 90, 20, THEME.gold, p.tag, THEME.dark, 12.5);
  y += 10;
  const dots = p.dots || [];
  const n = Math.max(dots.length, 1);
  const dotW = Math.min(18, (rect.w - 20) / n - 3);
  for (let i = 0; i < dots.length; i++) {
    g.fillStyle = DOT_COLORS[dots[i]] || DOT_COLORS.todo;
    g.fillRect(x + i * (dotW + 3), y, dotW, 7);
  }
  y += 22;
  const target = rule.target(state);
  if (target) {
    const d = Math.hypot(target.x - state.pos.x, target.z - state.pos.z);
    fitText(g, `NEXT ${target.name}`, x, y, rect.w - 95, 11.5, THEME.dim);
    text(g, formatDistance(d), rect.x + rect.w - 10, y, 13, THEME.text, 'right');
  }
  y += 15;
  if (p.lines && p.lines[0]) fitText(g, p.lines[0], x, y, rect.w - 20, 11, THEME.dim);
  drawRosterGrid(g, x, rect.y + rect.h - (view.missionTotal > 20 ? 25 : 22), rect.w - 20, view);
}
