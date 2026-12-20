// Pause screen: resume, restart, back to the board, and the key list.

import { el } from './screen-manager.js';
import { CONTROL_HINTS } from '../hud/controls-strip.js';

export function buildPauseScreen(missionName, actions) {
  return el('div.pause', {}, [
    el('div.pause-card', {}, [
      el('div.panel-title', { text: 'PAUSED' }),
      el('div.pause-mission', { text: missionName }),
      el('button.fly', { text: 'RESUME  [ESC]', onclick: actions.resume }),
      el('button.plain', { text: 'RESTART SORTIE  [BACKSPACE]', onclick: actions.restart }),
      el('button.plain', { text: 'MISSION BOARD', onclick: actions.board }),
      el('div.key-list', {}, CONTROL_HINTS.map(([keys, label]) => el('div.key-row', {}, [el('b', { text: keys.join(' ') }), el('span', { text: label })]))),
    ]),
  ]);
}
