// Systems panel (lower right): throttle, RPM, fuel with minutes left, gear, flaps, brakes and
// the refits fitted to this airframe.

import { THEME, panel, text, bar, pill } from './hud-theme.js';
import { enduranceMinutes, fuelWarningLevel } from '../flight/fuel-system.js';

function row(g, x, y, w, label, value, fraction, color) {
  text(g, label, x, y, 11, THEME.dim);
  text(g, value, x + w, y, 12.5, THEME.text, 'right');
  if (fraction !== null) bar(g, x + 70, y - 8, w - (label === 'FUEL' ? 181 : 128), 7, fraction, color);
}

export function drawSystemsPanel(g, rect, state, refitNames) {
  panel(g, rect.x, rect.y, rect.w, rect.h, 'SYSTEMS');
  const x = rect.x + 10;
  const w = rect.w - 20;
  let y = rect.y + 40;
  row(g, x, y, w, 'THROTTLE', `${Math.round(state.throttle * 100)}%`, state.throttle, THEME.cyan);
  y += 19;
  row(g, x, y, w, 'RPM', `${Math.round(state.engine.rpm / 10) * 10}`, state.engine.rpm / state.spec.maxRpm, THEME.cyan);
  y += 19;
  const fuelFrac = state.fuel / state.spec.fuelCapacity;
  const level = fuelWarningLevel(state);
  const fuelColor = level === 'ok' ? THEME.good : level === 'low' ? THEME.amber : THEME.bad;
  const minutes = enduranceMinutes(state);
  row(g, x, y, w, 'FUEL', `${Math.round(state.fuel)} KG  ${minutes > 0 ? Math.round(minutes) : 0} MIN`, fuelFrac, fuelColor);
  y += 16;
  const gearText = !state.spec.retractable ? (state.spec.floats ? 'FLOATS' : 'FIXED') : state.gearDown ? 'DOWN' : 'UP';
  pill(g, x, y, 76, 19, state.gearDown ? THEME.good : THEME.amber, `GEAR ${gearText}`, THEME.dark, 10.5);
  pill(g, x + 80, y, 62, 19, state.flaps > 0 ? THEME.cyan : 'rgba(255,255,255,0.2)', `FLAPS ${state.flaps * 15}\u00b0`, state.flaps > 0 ? THEME.dark : THEME.text, 10.5);
  pill(g, x + 146, y, 74, 19, state.brakes ? THEME.bad : 'rgba(255,255,255,0.2)', state.brakes ? 'BRAKES ON' : 'BRAKES OFF', state.brakes ? '#fff' : THEME.text, 10.5);
  y += 36;
  text(g, 'REFITS FITTED', x, y, 10.5, THEME.dim);
  y += 15;
  if (refitNames && refitNames.length) {
    let px = x;
    for (const name of refitNames.slice(0, 3)) {
      g.font = `bold 10px sans-serif`;
      const pw = Math.min(70, name.length * 6.4 + 12);
      pill(g, px, y - 12, pw, 16, 'rgba(88,225,255,0.22)', name, THEME.cyan, 9.5);
      px += pw + 4;
    }
  } else {
    text(g, 'NONE: BUY AT THE HANGAR', x, y, 11, THEME.text);
  }
  y += 22;
  text(g, 'G', x, y, 11, THEME.dim);
  text(g, state.gLoad.toFixed(1), x + 40, y, 12.5, state.gLoad > state.spec.gLimit ? THEME.bad : THEME.text, 'right');
  text(g, 'AOA', x + 60, y, 11, THEME.dim);
  const aoa = (state.alpha * 180) / Math.PI;
  bar(g, x + 92, y - 8, 90, 7, state.alpha / state.handling.alphaStall, state.alpha > state.handling.alphaStall * 0.85 ? THEME.bad : THEME.good);
  text(g, `${aoa.toFixed(0)}\u00b0`, x + w, y, 12.5, THEME.text, 'right');
}
