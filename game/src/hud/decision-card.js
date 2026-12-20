// Decision card: a timed choice the game raises at a real moment. Two numbered options, each
// with its consequences in numbers; the countdown bar drains and the default is marked.

import { THEME, panel, text, fitText, keycap, bar } from './hud-theme.js';

export function drawDecisionCard(g, rect, decisions, time) {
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
  const pulse = 0.6 + 0.4 * Math.sin(time * 7);
  panel(g, rect.x, rect.y, rect.w, rect.h, null, `rgba(255, 197, 61, ${0.6 + 0.4 * pulse})`);
  g.fillStyle = THEME.amber;
  g.fillRect(rect.x + 1.5, rect.y + 1.5, rect.w - 3, 22);
  text(g, 'DECISION', rect.x + 10, rect.y + 18, 14, THEME.dark);
  text(g, `${Math.ceil(active.remaining)} s`, rect.x + rect.w - 10, rect.y + 18, 15, THEME.dark, 'right');
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.fillRect(rect.x + 90, rect.y + 5, 1.5, 15);
  fitText(g, active.title, rect.x + 97, rect.y + 17, rect.w - 141, 11.5, THEME.dark);
  bar(g, rect.x + 2, rect.y + 24, rect.w - 4, 4, active.remaining / active.seconds, THEME.bad, 'rgba(0,0,0,0.4)');
  let y = rect.y + 34;
  const rowH = (rect.h - 38) / active.options.length;
  for (let i = 0; i < active.options.length; i++) {
    const option = active.options[i];
    g.fillStyle = i === active.defaultIndex ? 'rgba(88, 225, 255, 0.10)' : 'rgba(255,255,255,0.06)';
    g.fillRect(rect.x + 6, y, rect.w - 12, rowH - 4);
    keycap(g, rect.x + 11, y + 5, `${i + 1}`, 18);
    fitText(g, option.label, rect.x + 36, y + 17, i === active.defaultIndex ? rect.w - 100 : rect.w - 48, 13, THEME.text);
    if (i === active.defaultIndex) text(g, 'DEFAULT', rect.x + rect.w - 12, y + 16, 9.5, THEME.cyan, 'right');
    fitText(g, option.lines[0] || '', rect.x + 12, y + 33, rect.w - 24, 11, i === 0 ? THEME.amber : THEME.cyan);
    if (option.lines[1]) fitText(g, option.lines[1], rect.x + 12, y + 47, rect.w - 24, 11, THEME.dim);
    y += rowH;
  }
}
