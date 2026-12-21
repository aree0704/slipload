// Decision card: a timed choice the game raises at a real moment. Two numbered options, each
// with its consequences in numbers; the countdown bar drains and the default is marked.

import { THEME, panel, text, fitText, roundRect, bar } from './hud-theme.js';

export function drawDecisionCard(g, rect, decisions) {
  const active = decisions.active;
  if (!active) {
    panel(g, rect.x, rect.y, rect.w, rect.h, 'DECISIONS');
    const last = decisions.last;
    if (last) {
      text(g, `LAST: ${last.title}`, rect.x + 10, rect.y + 44, 11.5, THEME.dim);
      fitText(g, `YOU CHOSE ${last.choiceLabel}${last.byDefault ? ' (BY DEFAULT)' : ''}`, rect.x + 10, rect.y + 64, rect.w - 20, 12.5, THEME.amber);
      let y = rect.y + 84;
      for (const line of last.effects.slice(0, 3)) {
        fitText(g, line, rect.x + 10, y, rect.w - 20, 11, THEME.text);
        y += 16;
      }
    } else {
      text(g, 'NONE PENDING', rect.x + 10, rect.y + 46, 13, THEME.dim);
      fitText(g, 'A SHIFTED LOAD, LOW FUEL OR DAMAGE', rect.x + 10, rect.y + 70, rect.w - 20, 11, THEME.dim);
      fitText(g, 'WILL PUT A TIMED CHOICE HERE.', rect.x + 10, rect.y + 86, rect.w - 20, 11, THEME.dim);
      text(g, `TAKEN THIS SORTIE: ${decisions.taken}`, rect.x + 10, rect.y + 112, 11, THEME.dim);
    }
    return;
  }
  const { x, y, w, h } = rect;
  const seconds = Math.ceil(active.remaining);
  const color = seconds <= 3 ? THEME.bad : THEME.amber;
  roundRect(g, x, y, w, h, 7);
  g.fillStyle = 'rgba(5, 18, 36, 0.86)';
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.stroke();
  roundRect(g, x, y, w, 30, 5);
  g.fillStyle = color;
  g.fill();
  text(g, 'DECISION', x + 10, y + 22, 20, THEME.dark);
  g.fillRect(x + 127, y + 6, 2, 18);
  fitText(g, active.title, x + 140, y + 21, w - 204, 16, THEME.dark);
  text(g, `${seconds} s`, x + w - 10, y + 23, 22, THEME.dark, 'right');
  bar(g, x + 1, y + 30, w - 2, 4, active.remaining / active.seconds, THEME.bad, THEME.dark);

  const rowH = (h - HEADER - 2) / active.options.length;
  for (let i = 0; i < active.options.length; i++) {
    const option = active.options[i];
    const top = y + HEADER + i * rowH;
    const auto = i === active.defaultIndex;
    const ink = auto ? THEME.cyan : THEME.gold;
    roundRect(g, x + 5, top, w - 10, rowH - 4, 5);
    g.fillStyle = auto ? 'rgba(28, 155, 206, 0.22)' : 'rgba(255, 190, 55, 0.13)';
    g.fill();
    g.strokeStyle = auto ? '#48859f' : '#99835a';
    g.lineWidth = 1;
    g.stroke();
    roundRect(g, x + 10, top + 4, 38, rowH - 12, 4);
    g.fillStyle = ink;
    g.fill();
    text(g, String(i + 1), x + 29, top + 33, 28, THEME.dark, 'center');
    fitText(g, option.label, x + 59, top + 20, w - (auto ? 153 : 75), 19, THEME.text);
    if (auto) text(g, 'DEFAULT', x + w - 14, top + 19, 12, ink, 'right');
    fitText(g, option.consequence, x + 59, top + 39, w - 73, 15, ink);
  }
}

const HEADER = 38;

// The clickable area follows the same canvas grid as the keyboard prompts.
export function decisionAt(rect, active, x, y) {
  if (!active || x < rect.x + 5 || x > rect.x + rect.w - 5) return -1;
  const rowH = (rect.h - HEADER - 2) / active.options.length;
  const dy = y - rect.y - HEADER;
  const index = Math.floor(dy / rowH);
  return index >= 0 && index < active.options.length && dy % rowH < rowH - 4 ? index : -1;
}
