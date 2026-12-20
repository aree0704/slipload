// The board's left column: the dispatcher's portrait and today's word, the pilot's rank with
// progress to the next one, career points, medal tally and the feat grid.

import { el } from './screen-manager.js';
import { drawDispatcherPortrait } from '../hud/radio-line.js';
import { DISPATCHER } from '../radio/radio-lines.js';
import { FEATS } from '../career/feat-book.js';
import { RANKS } from '../career/pilot-rank.js';
import { COMPANY } from '../app/game-title.js';

function portraitCanvas(size) {
  const canvas = document.createElement('canvas');
  canvas.width = size * 2;
  canvas.height = size * 2;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  const g = canvas.getContext('2d');
  g.scale(2, 2);
  drawDispatcherPortrait(g, size / 2, size / 2, size / 2 - 2, false, 0);
  return canvas;
}

function dispatcherWord(career) {
  if (career.data.flown === 0) return 'Freight is loose in the back, pilot. Bank gently or it walks.';
  if (career.medalledCount() >= career.missionCount) return 'Every run on the board is done. Go for gold.';
  return 'Points buy refits. Straps first, if you ask me.';
}

export function buildPilotColumn(career, counts) {
  const rank = career.rank();
  const nextPoints = rank.next ? RANKS[rank.index + 1].points : rank.points;
  const thisPoints = RANKS[rank.index].points;
  const progress = rank.next ? (rank.points - thisPoints) / Math.max(1, nextPoints - thisPoints) : 1;
  const featCells = FEATS.map((f) => el(`span.feat${career.data.feats[f.id] ? '.earned' : ''}`, { title: `${f.name}: ${f.text}` }));
  const earned = FEATS.filter((f) => career.data.feats[f.id]);
  return el('aside.board-pilot', {}, [
    el('div.panel-title', { text: 'DISPATCH' }),
    el('div.dispatch', {}, [
      portraitCanvas(54),
      el('div.dispatch-text', {}, [el('div.dispatch-name', { text: `${DISPATCHER.name} \u00b7 ${DISPATCHER.callsign}` }), el('div.dispatch-line', { text: `"${dispatcherWord(career)}"` })]),
    ]),
    el('div.panel-title', { text: 'PILOT' }),
    el('div.rank-name', { text: rank.name }),
    el('div.rank-bar', {}, [el('span', { style: { width: `${Math.round(progress * 100)}%` } })]),
    el('div.rank-next', { text: rank.next ? `${rank.toNext} RANK PTS TO ${rank.next}` : 'TOP OF THE LADDER' }),
    el('div.stat-grid', {}, [
      el('span', { text: 'POINTS' }), el('b', { text: String(career.data.points) }),
      el('span', { text: 'SORTIES FLOWN' }), el('b', { text: String(career.data.flown) }),
      el('span', { text: 'GOLD / SILVER / BRONZE' }), el('b', { text: `${career.countMedals('gold')} / ${career.countMedals('silver')} / ${career.countMedals('bronze')}` }),
      el('span', { text: 'REFITS OWNED' }), el('b', { text: `${career.refitCount()} / ${counts.refits}` }),
    ]),
    el('div.panel-title', { text: `FEATS ${earned.length} / ${FEATS.length}` }),
    el('div.feat-grid', {}, featCells),
    el('div.feat-list', {}, FEATS.slice(0, 6).map((f) => el(`div.feat-row${career.data.feats[f.id] ? '.earned' : ''}`, {}, [el('b', { text: f.name }), el('span', { text: f.text })]))),
  ]);
}
