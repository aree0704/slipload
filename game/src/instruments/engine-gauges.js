// Small engine gauges: tachometer, fuel quantity and oil temperature, each a half-sweep dial.

import { drawBezel, drawNeedle, drawArc, dialAngle } from './gauge-face.js';
import { text } from '../hud/hud-theme.js';

const START = -Math.PI * 0.72;
const END = Math.PI * 0.72;

function smallGauge(g, cx, cy, r, value, min, max, caption, readout, arcs, needleColor) {
  drawBezel(g, cx, cy, r);
  for (const arc of arcs) drawArc(g, cx, cy, r, arc[0], arc[1], min, max, START, END, arc[2]);
  for (let i = 0; i <= 4; i++) {
    const a = START + ((END - START) * i) / 4;
    g.strokeStyle = '#f3f7fb';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(cx + Math.sin(a) * r * 0.9, cy - Math.cos(a) * r * 0.9);
    g.lineTo(cx + Math.sin(a) * r * 0.72, cy - Math.cos(a) * r * 0.72);
    g.stroke();
  }
  text(g, caption, cx, cy + r * 0.52, r * 0.3, '#58e1ff', 'center');
  text(g, readout, cx, cy + r * 0.86, r * 0.28, '#f3f7fb', 'center');
  drawNeedle(g, cx, cy, r, dialAngle(value, min, max, START, END), needleColor || '#ffffff', 0.78);
}

export function drawTachometer(g, cx, cy, r, state) {
  const max = state.spec.maxRpm * 1.1;
  smallGauge(g, cx, cy, r, state.engine.rpm, 0, max, 'RPM', `${Math.round(state.engine.rpm / 10) * 10}`, [
    [state.spec.idleRpm, state.spec.maxRpm * 0.92, '#4ef08a'],
    [state.spec.maxRpm * 0.92, max, '#ff5a4f'],
  ]);
}

export function drawFuelGauge(g, cx, cy, r, state) {
  const frac = state.fuel / state.spec.fuelCapacity;
  smallGauge(g, cx, cy, r, frac, 0, 1, 'FUEL', `${Math.round(frac * 100)}%`, [
    [0, 0.2, '#ff5a4f'],
    [0.2, 1, '#4ef08a'],
  ], frac < 0.2 ? '#ff5a4f' : '#ffffff');
}

// Oil temperature follows power demand and climbs when the engine is hurt.
export function oilTemperature(state) {
  const running = state.engine.rpm > 400 ? 1 : 0;
  return 40 + running * (45 + 38 * state.throttle + (1 - state.health.engine) * 60);
}

export function drawOilGauge(g, cx, cy, r, state) {
  const temp = oilTemperature(state);
  smallGauge(g, cx, cy, r, temp, 40, 180, 'OIL', `${Math.round(temp)}\u00b0`, [
    [70, 135, '#4ef08a'],
    [135, 180, '#ff5a4f'],
  ], temp > 135 ? '#ff5a4f' : '#ffffff');
}
