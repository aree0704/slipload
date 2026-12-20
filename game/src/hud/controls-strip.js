// Controls strip along the bottom edge: key caps with what each does.

import { THEME, text, keycap } from './hud-theme.js';

export const CONTROL_HINTS = [
  [['W', 'S'], 'PITCH'],
  [['A', 'D'], 'ROLL'],
  [['Q', 'E'], 'RUDDER'],
  [['R', 'F'], 'THROTTLE'],
  [['Z', 'X'], 'FLAPS'],
  [['G'], 'GEAR'],
  [['B'], 'BRAKE'],
  [['SPACE'], 'DROP'],
  [['1', '2'], 'DECIDE'],
  [['C'], 'CAMERA'],
  [['ESC'], 'PAUSE'],
  [['MOUSE'], 'STICK'],
];

export function drawControlsStrip(g, rect) {
  g.fillStyle = 'rgba(6, 16, 31, 0.94)';
  g.fillRect(rect.x, rect.y, rect.w, rect.h);
  let x = 12;
  for (const [keys, label] of CONTROL_HINTS) {
    for (const key of keys) x += keycap(g, x, rect.y + 1, key) + 2;
    text(g, label, x + 2, rect.y + 13, 10.5, THEME.dim);
    g.font = 'bold 10.5px sans-serif';
    x += g.measureText(label).width + 16;
  }
}
