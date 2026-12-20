// Annunciator row: caption lights across the top of the instrument panel. The active ones are
// lit in their colour; the rest stay dark so the row reads as a real panel.

import { text, roundRect } from '../hud/hud-theme.js';
import { isShifted } from '../flight/cargo-shift.js';
import { fuelWarningLevel } from '../flight/fuel-system.js';

// Each light: label, colour when lit, and whether it is lit now.
export function annunciatorStates(state, extra) {
  const fuel = fuelWarningLevel(state);
  const worst = Math.min(state.health.engine, state.health.leftWing, state.health.rightWing, state.health.tail, state.health.gear, state.health.airframe);
  return [
    { label: 'STALL', color: '#ff5a4f', lit: state.stalled && !state.onGround },
    { label: 'LOAD SHIFT', color: '#ffb02e', lit: isShifted(state.cargo) },
    { label: 'CG LIMIT', color: '#ff5a4f', lit: state.cargo.worstShift > 0 && (Math.abs(state.cargo.side) > 0.55 || Math.abs(state.cargo.aft) > 0.45) },
    { label: 'SLIDING', color: '#ffb02e', lit: state.cargo.sliding },
    { label: 'LOW FUEL', color: fuel === 'low' ? '#ffb02e' : '#ff5a4f', lit: fuel !== 'ok' },
    { label: 'GEAR DN', color: '#4ef08a', lit: state.gearDown },
    { label: 'FLAPS', color: '#58e1ff', lit: state.flaps > 0 },
    { label: 'BRAKE', color: '#ff5a4f', lit: state.brakes },
    { label: 'DAMAGE', color: worst < 0.6 ? '#ff5a4f' : '#ffb02e', lit: worst < 0.9 },
    { label: 'OVERSPEED', color: '#ff5a4f', lit: state.airspeed > state.spec.neverExceed * 0.97 },
    { label: 'ENG FAIL', color: '#ff5a4f', lit: state.engine.failed || state.fuel <= 0 },
    { label: (extra && extra.label) || 'DECISION', color: '#ffc53d', lit: !!(extra && extra.lit) },
  ];
}

export function drawAnnunciators(g, x, y, w, h, state, extra, time) {
  const lights = annunciatorStates(state, extra);
  const cell = w / lights.length;
  for (let i = 0; i < lights.length; i++) {
    const light = lights[i];
    const cx = x + i * cell;
    roundRect(g, cx + 2, y, cell - 4, h, 3);
    const blink = light.color === '#ff5a4f' ? 0.75 + 0.25 * Math.sin(time * 9) : 1;
    g.fillStyle = light.lit ? light.color : '#131c28';
    g.globalAlpha = light.lit ? blink : 1;
    g.fill();
    g.globalAlpha = 1;
    g.strokeStyle = light.lit ? '#ffffff' : '#3a4756';
    g.lineWidth = 1;
    g.stroke();
    text(g, light.label, cx + cell / 2, y + h - 4.5, 10.5, light.lit ? '#06101f' : '#55657a', 'center');
  }
  return lights;
}
