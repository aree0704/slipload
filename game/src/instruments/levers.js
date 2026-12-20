// Throttle and flap levers: two slots with knobs that sit where the controls are set.

import { text, roundRect } from '../hud/hud-theme.js';

function slot(g, x, y, h, position, knobColor, label, value) {
  roundRect(g, x - 5, y, 10, h, 5);
  g.fillStyle = '#06101f';
  g.fill();
  g.strokeStyle = '#6f7f92';
  g.lineWidth = 1.5;
  g.stroke();
  const ky = y + h - 8 - position * (h - 16);
  g.fillStyle = '#9aa7b4';
  g.fillRect(x - 2, ky, 4, y + h - ky - 4);
  roundRect(g, x - 13, ky - 8, 26, 16, 4);
  g.fillStyle = knobColor;
  g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.5)';
  g.stroke();
  text(g, label, x, y - 5, 10.5, '#58e1ff', 'center');
  text(g, value, x, y + h + 13, 11, '#f3f7fb', 'center');
}

export function drawLevers(g, x, y, h, state) {
  slot(g, x, y, h, state.throttle, '#1d2129', 'THR', `${Math.round(state.throttle * 100)}`);
  slot(g, x + 44, y, h, 1 - state.flaps / 2, '#f3f7fb', 'FLAP', `${state.flaps * 15}\u00b0`);
  // Flap detent marks.
  g.fillStyle = '#f3f7fb';
  for (let i = 0; i <= 2; i++) g.fillRect(x + 44 + 16, y + 8 + (i / 2) * (h - 16) - 1, 6, 2);
}
