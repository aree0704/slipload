// Title screen: the name, the one-line rule, the true counts and the way in.

import { el } from './screen-manager.js';
import { GAME_NAME, TAGLINE, COMPANY } from '../app/game-title.js';

export function buildTitleScreen(countStrip, onStart) {
  return el('div.title', {}, [
    el('div.title-card', {}, [
      el('div.title-company', { text: COMPANY }),
      el('h1.title-name', { text: GAME_NAME }),
      el('div.title-tagline', { text: TAGLINE }),
      el('div.title-counts', {}, [el('div', { text: countStrip.product }), el('div', { text: countStrip.extras })]),
      el('div.title-rules', {}, [
        el('div', { text: 'Bank past the net\u2019s limit and the crates slide: the CG walks, she pulls toward the heavy side, trims nose-heavy or tail-heavy and stalls sooner.' }),
        el('div', { text: 'Fly it back gently to walk the load home, land to re-lash it, or jettison crates when a timed decision card asks.' }),
      ]),
      el('button.fly', { text: 'OPEN THE MISSION BOARD  [ENTER]', onclick: onStart }),
    ]),
  ]);
}
