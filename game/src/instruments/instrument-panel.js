// The instrument panel: the annunciator row, the six flight instruments, three engine gauges
// and the throttle and flap levers on one lit panel. Drawn along the bottom in chase view and
// larger, as the dashboard, in cockpit view.

import { drawAirspeedIndicator } from './airspeed-indicator.js';
import { drawAttitudeIndicator } from './attitude-indicator.js';
import { drawAltimeter } from './altimeter.js';
import { drawTurnCoordinator } from './turn-coordinator.js';
import { drawHeadingIndicator } from './heading-indicator.js';
import { drawVerticalSpeedIndicator } from './vertical-speed-indicator.js';
import { drawTachometer, drawFuelGauge, drawOilGauge } from './engine-gauges.js';
import { drawLevers } from './levers.js';
import { drawAnnunciators } from './annunciators.js';
import { text } from '../hud/hud-theme.js';

function panelBody(g, x, y, w, h, cockpit) {
  const grad = g.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, cockpit ? '#33404f' : '#2a3644');
  grad.addColorStop(1, '#18212c');
  g.fillStyle = grad;
  if (cockpit) {
    // A dashboard with a raised centre, as seen from the seat.
    g.beginPath();
    g.moveTo(x, y + 34);
    g.quadraticCurveTo(x + w * 0.5, y - 26, x + w, y + 34);
    g.lineTo(x + w, y + h);
    g.lineTo(x, y + h);
    g.closePath();
    g.fill();
  } else {
    g.fillRect(x, y, w, h);
  }
  g.fillStyle = '#0c131c';
  g.fillRect(x, y + h - 3, w, 3);
  // Screw heads.
  g.fillStyle = '#7d8a98';
  for (const sx of [x + 10, x + w - 10]) {
    g.beginPath();
    g.arc(sx, y + h - 12, 2.5, 0, Math.PI * 2);
    g.fill();
  }
}

// rect: { x, y, w, h }. view: { state, targetBearing, elevationOffset, decisionActive, time }.
export function drawInstrumentPanel(g, rect, view, cockpit) {
  const { state } = view;
  panelBody(g, rect.x, rect.y, rect.w, rect.h, cockpit);
  const annY = rect.y + (cockpit ? 40 : 4);
  const annW = cockpit ? rect.w * 0.8 : rect.w - 24;
  drawAnnunciators(g, rect.x + (rect.w - annW) / 2, annY, annW, 16, state, { label: 'DECISION', lit: view.decisionActive }, view.time);

  const top = annY + 22;
  const space = rect.y + rect.h - top - 6;
  const r = Math.min(space / 2 - 3, cockpit ? 74 : 58);
  const cy = top + space / 2 + 1;
  const gap = r * 2 + (cockpit ? 10 : 19);
  const six = 6 * gap;
  const engineR = r * 0.46;
  // Centre the whole row: levers, the six, then the engine cluster.
  const groupW = 84 + six + 22 + engineR * 4 + 8;
  const startX = rect.x + (rect.w - groupW) / 2 + 84 + r + 5;
  drawAirspeedIndicator(g, startX, cy, r, state);
  drawAttitudeIndicator(g, startX + gap, cy, r, state);
  drawAltimeter(g, startX + gap * 2, cy, r, state, view.elevationOffset);
  drawTurnCoordinator(g, startX + gap * 3, cy, r, state);
  drawHeadingIndicator(g, startX + gap * 4, cy, r, state.heading, view.targetBearing);
  drawVerticalSpeedIndicator(g, startX + gap * 5, cy, r, state);

  const ex = startX + gap * 5 + r + 14 + engineR;
  drawTachometer(g, ex, cy - engineR - 3, engineR, state);
  drawFuelGauge(g, ex, cy + engineR + 3, engineR, state);
  drawOilGauge(g, ex + engineR * 2 + 8, cy - engineR - 3, engineR, state);
  const plateX = ex + engineR * 2 + (cockpit ? 14 : 28);
  // Company plate under the oil gauge.
  text(g, 'PELICAN POST', plateX, cy + engineR - 4, 9.5, '#9fb6cc', 'center');
  text(g, state.spec.registration, plateX, cy + engineR + 11, 13, '#ffc53d', 'center');
  drawLevers(g, startX - r - 78, top + 12, space - 27, state);
}
