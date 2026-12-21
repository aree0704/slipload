// Load and balance panel: a top-view cabin floor with the crates where they have slid to, the
// centre of gravity dot inside its safe box, and what the shift is doing in numbers.

import { THEME, panel, text, fitText } from './hud-theme.js';
import { CG_LIMIT_SIDE, CG_LIMIT_AFT, SHIFT_ALERT, isShifted, slideBankDegrees } from '../flight/cargo-shift.js';
import { pullDescription, trimDescription } from '../flight/handling-modifiers.js';
import { toKnots, toFeetPerMinute } from '../core/units.js';

export function drawLoadPanel(g, rect, state, time) {
  const cargo = state.cargo;
  const h = state.handling;
  const shifted = isShifted(cargo);
  panel(g, rect.x, rect.y, rect.w, rect.h, 'LOAD & BALANCE', shifted ? THEME.amber : null);
  fitText(g, cargo.mass > 0 ? `${cargo.crates} CRATES  ${Math.round(cargo.mass)} KG` : 'NO FREIGHT', rect.x + rect.w - 10, rect.y + 18, 88, 11.5, THEME.text, 'right');

  // Cabin floor, nose up the panel.
  const fx = rect.x + 12;
  const fy = rect.y + 28;
  const fw = 69;
  const fh = 130;
  g.fillStyle = 'rgba(255,255,255,0.08)';
  g.fillRect(fx, fy, fw, fh);
  g.strokeStyle = THEME.dim;
  g.lineWidth = 1;
  g.strokeRect(fx, fy, fw, fh);
  // Safe box for the centre of gravity.
  const sx = (SHIFT_ALERT / CG_LIMIT_SIDE) * (fw / 2 - 8);
  const sy = (SHIFT_ALERT / CG_LIMIT_AFT) * (fh / 2 - 8);
  g.strokeStyle = THEME.good;
  g.setLineDash([3, 3]);
  g.strokeRect(fx + fw / 2 - sx, fy + fh / 2 - sy, sx * 2, sy * 2);
  g.setLineDash([]);
  g.strokeStyle = 'rgba(255,255,255,0.25)';
  g.beginPath();
  g.moveTo(fx + fw / 2, fy);
  g.lineTo(fx + fw / 2, fy + fh);
  g.moveTo(fx, fy + fh / 2);
  g.lineTo(fx + fw, fy + fh / 2);
  g.stroke();
  text(g, 'NOSE', fx + fw / 2, fy + 10, 8.5, THEME.dim, 'center');

  // Crates in two columns, all displaced by the slide.
  const ox = (cargo.side / CG_LIMIT_SIDE) * (fw / 2 - 26);
  const oy = (cargo.aft / CG_LIMIT_AFT) * (fh / 2 - 44);
  const rows = Math.ceil(cargo.crates / 2);
  for (let i = 0; i < cargo.crates; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx = fx + fw / 2 + (col ? 2 : -20) + ox;
    const cy = fy + fh / 2 - (rows * 22) / 2 + row * 22 + oy;
    g.fillStyle = cargo.sliding ? '#ffb347' : '#c9954f';
    g.fillRect(cx, cy, 18, 18);
    g.strokeStyle = '#6b4520';
    g.strokeRect(cx + 0.5, cy + 0.5, 17, 17);
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + 18, cy + 18);
    g.stroke();
  }
  const dotX = fx + fw / 2 + (cargo.side / CG_LIMIT_SIDE) * (fw / 2 - 8);
  const dotY = fy + fh / 2 + (cargo.aft / CG_LIMIT_AFT) * (fh / 2 - 8);
  g.fillStyle = shifted ? THEME.bad : THEME.good;
  g.beginPath();
  g.arc(dotX, dotY, 5 + (shifted ? Math.sin(time * 8) : 0), 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#fff';
  g.lineWidth = 1.5;
  g.stroke();

  const x = rect.x + 89;
  let y = rect.y + 42;
  const sideCm = Math.round(Math.abs(cargo.side) * 100);
  const aftCm = Math.round(Math.abs(cargo.aft) * 100);
  const offset = sideCm < 1 && aftCm < 1 ? 'LOAD CENTRED' : `LOAD ${sideCm} CM ${cargo.side >= 0 ? 'R' : 'L'}  ${aftCm} CM ${cargo.aft >= 0 ? 'AFT' : 'FWD'}`;
  fitText(g, offset, x, y, rect.w - 94, 13, shifted ? THEME.amber : THEME.good);
  y += 19;
  fitText(g, pullDescription(h), x, y, rect.w - 94, 12, Math.abs(h.rollPull) > 0.01 ? THEME.amber : THEME.text);
  y += 17;
  fitText(g, trimDescription(h), x, y, rect.w - 94, 11, THEME.text);
  y += 19;
  const delta = h.stallDeltaKt;
  fitText(g, `STALL ${Math.round(toKnots(h.stallSpeed))} KT (${delta >= 0 ? '+' : ''}${delta.toFixed(0)})`, x, y, rect.w - 94, 12.5, delta > 3 ? THEME.bad : THEME.text);
  y += 17;
  fitText(g, `MASS ${Math.round(h.mass)} KG`, x, y, rect.w - 94, 11.5, THEME.text);
  y += 16;
  fitText(g, `BEST CLIMB ${Math.round(toFeetPerMinute(h.climbRate) / 10) * 10} FPM`, x, y, rect.w - 94, 11.5, THEME.text);
  y += 18;
  fitText(g, cargo.mass > 0 ? `NET HOLDS TO ${Math.round(slideBankDegrees(cargo))} DEG BANK` : 'HOLD EMPTY', x, y, rect.w - 94, 10.5, THEME.cyan);
}
