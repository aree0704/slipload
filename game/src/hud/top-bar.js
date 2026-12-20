// The top bar: the game's name and its one-line rule on the left, the true content counts on the right.

import { THEME, text, fontOf } from './hud-theme.js';
import { GAME_NAME, TAGLINE } from '../app/game-title.js';

export function drawTopBar(g, rect, counts) {
  g.fillStyle = 'rgba(6, 16, 31, 0.92)';
  g.fillRect(rect.x, rect.y, rect.w, rect.h);
  g.fillStyle = THEME.amber;
  g.fillRect(rect.x, rect.y + rect.h - 2, rect.w, 2);
  text(g, GAME_NAME, 10, 17, 15, THEME.amber);
  text(g, TAGLINE, 104, 17, 12.5, THEME.text);
  if (!counts) return;
  // The counts take whatever room the rule leaves, shrinking their type to fit beside it.
  g.font = fontOf(12.5);
  const room = rect.w - 10 - (104 + g.measureText(TAGLINE).width + 18);
  let size = 12;
  g.font = fontOf(size);
  while (size > 8.5 && g.measureText(counts).width > room) {
    size -= 0.5;
    g.font = fontOf(size);
  }
  text(g, counts, rect.w - 10, 17, size, THEME.cyan, 'right');
}
