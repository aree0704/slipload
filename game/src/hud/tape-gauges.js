// Tape gauges beside the centre view: a sliding speed tape with the stall band, clean-stall and
// approach-speed marks, and an altitude tape with the ground band; each boxes the current value
// and carries the large readout above it.

import { THEME, outlinedText, text, roundRect } from './hud-theme.js';
import { toKnots, toFeet, toFeetPerMinute } from '../core/units.js';

function tapeFrame(g, rect) {
  roundRect(g, rect.x, rect.y, rect.w, rect.h, 6);
  g.fillStyle = 'rgba(9, 24, 44, 0.66)';
  g.fill();
  g.lineWidth = 1.5;
  g.strokeStyle = THEME.panelEdge;
  g.stroke();
}

function valueBox(g, rect, label, value, unit, alignRight) {
  const cy = rect.y + rect.h / 2;
  g.fillStyle = THEME.dark;
  g.fillRect(rect.x - 3, cy - 15, rect.w + 6, 30);
  g.strokeStyle = THEME.amber;
  g.lineWidth = 2;
  g.strokeRect(rect.x - 3, cy - 15, rect.w + 6, 30);
  text(g, value, rect.x + rect.w / 2, cy + 8, 22, THEME.text, 'center');
  // Large readout above the tape.
  const x = alignRight ? rect.x + rect.w : rect.x;
  outlinedText(g, label, x, rect.y - 34, 12, THEME.cyan, alignRight ? 'right' : 'left');
  outlinedText(g, `${value} ${unit}`, x, rect.y - 9, 24, THEME.text, alignRight ? 'right' : 'left');
}

export function drawSpeedTape(g, rect, state) {
  tapeFrame(g, rect);
  const kt = toKnots(state.airspeed);
  const stall = toKnots(state.handling.stallSpeed);
  const clean = toKnots(state.handling.cleanStallSpeed);
  const vref = stall * 1.3;
  const cy = rect.y + rect.h / 2;
  const px = rect.h === 250 ? 3.1 : rect.h / 118;
  g.save();
  g.beginPath();
  g.rect(rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2);
  g.clip();
  const yOf = (v) => cy - (v - kt) * px;
  // Stall band in red up to the stall speed with this load and damage.
  g.fillStyle = 'rgba(255, 90, 79, 0.75)';
  g.fillRect(rect.x + rect.w - 9, yOf(stall), 8, rect.h);
  g.fillStyle = 'rgba(78, 240, 138, 0.7)';
  g.fillRect(rect.x + rect.w - 9, yOf(toKnots(state.spec.neverExceed) * 0.9), 8, yOf(vref) - yOf(toKnots(state.spec.neverExceed) * 0.9));
  for (let v = Math.floor((kt - 60) / 5) * 5; v <= kt + 60; v += 5) {
    if (v < 0) continue;
    const y = yOf(v);
    const major = v % 10 === 0;
    g.fillStyle = THEME.text;
    g.fillRect(rect.x + rect.w - (major ? 22 : 16), y - 0.75, major ? 12 : 6, 1.5);
    // Reserve the tick labels' space for the reference marks and the value box.
    if (Math.abs(y - cy) < 23 || Math.abs(y - yOf(stall)) < 15 ||
        Math.abs(y - yOf(vref)) < 15 || Math.abs(y - yOf(clean)) < 15) continue;
    if (v % 20 === 0) text(g, `${v}`, rect.x + rect.w - 26, y + 4.5, 12.5, THEME.text, 'right');
  }
  function mark(v, label, color, below = false) {
    const y = yOf(v);
    g.fillStyle = color;
    g.fillRect(rect.x + 2, y - 1, rect.w - 4, 2);
    text(g, label, rect.x + 4, y + (below ? 11 : -3), 9.5, color);
  }
  mark(stall, `STALL ${Math.round(stall)}`, THEME.bad);
  if (Math.abs(stall - clean) > 1.5) mark(clean, `CLEAN ${Math.round(clean)}`, THEME.dim, (stall - clean) * px < 13);
  mark(vref, `VREF ${Math.round(vref)}`, THEME.cyan);
  g.restore();
  valueBox(g, rect, 'SPD', `${Math.round(kt)}`, 'KT', false);
  outlinedText(g, `STALL ${Math.round(stall)}  G ${state.gLoad.toFixed(1)}`, rect.x, rect.y + rect.h + 15, 11.5, state.handling.stallDeltaKt > 3 ? THEME.amber : THEME.dim);
}

export function drawAltitudeTape(g, rect, state, elevationOffset) {
  tapeFrame(g, rect);
  const ft = toFeet(state.pos.y - state.spec.gearHeight + (elevationOffset || 0));
  const agl = toFeet(state.agl);
  const cy = rect.y + rect.h / 2;
  const px = rect.h === 250 ? 0.42 : rect.h / 800;
  g.save();
  g.beginPath();
  g.rect(rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2);
  g.clip();
  const yOf = (v) => cy - (v - ft) * px;
  // Ground band: everything below the surface under the aircraft.
  g.fillStyle = 'rgba(190, 120, 60, 0.75)';
  g.fillRect(rect.x + 1, yOf(ft - agl), 9, rect.h);
  for (let v = Math.floor((ft - 450) / 50) * 50; v <= ft + 450; v += 50) {
    const y = yOf(v);
    const major = v % 100 === 0;
    g.fillStyle = THEME.text;
    g.fillRect(rect.x + 10, y - 0.75, major ? 12 : 6, 1.5);
    if (v % 200 === 0 && Math.abs(y - cy) >= 23) text(g, `${v}`, rect.x + 26, y + 4.5, 12.5, THEME.text);
  }
  g.restore();
  valueBox(g, rect, 'ALT', `${Math.round(ft / 2) * 2}`, 'FT', true);
  const vs = Math.round(toFeetPerMinute(state.verticalSpeed) / 10) * 10;
  outlinedText(g, `AGL ${Math.round(agl)}  VS ${vs > 0 ? '+' : ''}${vs}`, rect.x + rect.w, rect.y + rect.h + 15, 12, THEME.text, 'right');
  // Vertical speed needle on the outer edge.
  const vy = Math.max(-rect.h / 2 + 6, Math.min(rect.h / 2 - 6, -vs * 0.07));
  g.fillStyle = vs < -700 ? THEME.bad : THEME.good;
  g.beginPath();
  g.moveTo(rect.x + rect.w + 3, cy + vy);
  g.lineTo(rect.x + rect.w + 8, cy + vy - 5);
  g.lineTo(rect.x + rect.w + 8, cy + vy + 5);
  g.closePath();
  g.fill();
}
