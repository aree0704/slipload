// Status callout: one line under the compass saying where you stand against the objective
// ("ON LINE FOR GATE 3"), green when good, amber or red when not. Warnings take it over.

import { THEME, fitText, roundRect, toneColor, fontOf } from './hud-theme.js';

// The most urgent flight warning, or null: these outrank the mission callout.
export function flightWarning(state, outOfBoundsSeconds) {
  if (state.crashed) return { text: `CRASH: ${state.crashed.cause}`, tone: 'bad' };
  if (state.stalled && !state.onGround) return { text: 'STALL: NOSE DOWN, ADD POWER', tone: 'bad' };
  if (outOfBoundsSeconds >= 0) return { text: `TURN BACK: LEAVING AREA ${Math.ceil(outOfBoundsSeconds)} S`, tone: 'bad' };
  if (!state.onGround && state.agl < 45 && state.verticalSpeed < -6) return { text: 'SINK RATE: PULL UP', tone: 'bad' };
  if (state.fuel <= 0) return { text: 'FUEL EXHAUSTED: GLIDE', tone: 'bad' };
  return null;
}

export function drawStatusCallout(g, rect, callout) {
  if (!callout) return;
  const color = toneColor(callout.tone);
  g.font = fontOf(14);
  const w = Math.min(rect.w, g.measureText(callout.text).width + 34);
  const x = rect.x + rect.w / 2 - w / 2;
  roundRect(g, x, rect.y, w, rect.h, 5);
  g.fillStyle = 'rgba(6, 16, 31, 0.86)';
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = color;
  g.stroke();
  g.fillStyle = color;
  g.beginPath();
  g.arc(x + 13, rect.y + rect.h / 2, 4.5, 0, Math.PI * 2);
  g.fill();
  fitText(g, callout.text, x + 24, rect.y + 17, w - 34, 14, color);
}
