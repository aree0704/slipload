// Draws the score popups pushed by the mission rules: a gold number with its tag, rising and fading.

import { outlinedText, roundRect, toneColor, fontOf, THEME } from './hud-theme.js';

export function drawScorePopups(g, popups) {
  for (const p of popups.list) {
    if (!p.visible) continue;
    const t = p.age / p.life;
    const alpha = t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;
    const pop = p.age < 0.15 ? 0.7 + (p.age / 0.15) * 0.5 : 1.2 - Math.min(0.2, (p.age - 0.15) * 1.2);
    const color = toneColor(p.tone);
    g.globalAlpha = Math.max(0, alpha);
    const x = Math.max(420, Math.min(900, p.sx));
    const y = Math.max(170, Math.min(470, p.sy));
    outlinedText(g, p.text, x, y, 36 * pop, color, 'center');
    if (p.tag) {
      g.font = fontOf(15);
      const w = g.measureText(p.tag).width + 18;
      roundRect(g, x - w / 2, y + 8, w, 22, 11);
      g.fillStyle = color;
      g.fill();
      g.fillStyle = THEME.dark;
      g.textAlign = 'center';
      g.fillText(p.tag, x, y + 24);
    }
    g.globalAlpha = 1;
  }
}
