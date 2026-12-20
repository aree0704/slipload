// The top bar: the game's name and its one-line rule on the left, the true content counts on the right.

import { THEME, text } from './hud-theme.js';
import { GAME_NAME, TAGLINE } from '../app/game-title.js';

export function drawTopBar(g, rect, counts) {
  g.fillStyle = 'rgba(6, 16, 31, 0.92)';
  g.fillRect(rect.x, rect.y, rect.w, rect.h);
  g.fillStyle = THEME.amber;
  g.fillRect(rect.x, rect.y + rect.h - 2, rect.w, 2);
  text(g, GAME_NAME, 10, 17, 15, THEME.amber);
  text(g, TAGLINE, 104, 17, 12.5, THEME.text);
  if (counts) text(g, counts, rect.w - 10, 17, 11.5, THEME.cyan, 'right');
}
