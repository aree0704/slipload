// The top bar: the game's name and its one-line rule on the left, the true content counts on the right.

import { THEME, text, fitText } from './hud-theme.js';
import { GAME_NAME, TAGLINE } from '../app/game-title.js';

export function drawTopBar(g, rect, counts) {
  g.fillStyle = 'rgba(6, 16, 31, 0.92)';
  g.fillRect(rect.x, rect.y, rect.w, rect.h);
  g.fillStyle = THEME.amber;
  g.fillRect(rect.x, rect.y + rect.h - 2, rect.w, 2);
  text(g, GAME_NAME, 12, 28, 20, THEME.amber);
  g.fillRect(142, 8, 2, 26);
  fitText(g, TAGLINE, 158, 34, rect.w - 630, 35, THEME.text);
  if (!counts) return;
  fitText(g, counts.product, rect.w - 12, 19, 448, 19, THEME.cyan, 'right');
  fitText(g, counts.extras, rect.w - 12, 36, 448, 13.5, THEME.dim, 'right');
}
