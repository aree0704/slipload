// The board's right column: the four airframes (model preview, stall / cruise / endurance /
// crates with the fitted refits applied, stat pips, the rank that unlocks each) and the refit
// shop with each refit's price and the numbers it changes.

import { el } from './screen-manager.js';
import { hangarPreview } from './hangar-preview.js';
import { AIRFRAMES, airframeFigures } from '../aircraft/airframe-hangar.js';
import { REFITS, refittedSpec } from '../career/refit-catalogue.js';
import { RANKS } from '../career/pilot-rank.js';

function pips(value) {
  return el('span.pips', {}, [0, 1, 2, 3, 4].map((i) => el(`i${i < value ? '.on' : ''}`)));
}

function airframeCard(renderer, spec, career, selected, onPick) {
  const open = career.airframeUnlocked(spec);
  const figures = airframeFigures(refittedSpec(spec, career.fittedRefits()));
  const stock = airframeFigures(spec);
  const stallText = figures.stallKt !== stock.stallKt ? `${figures.stallKt} KT (${figures.stallKt - stock.stallKt})` : `${figures.stallKt} KT`;
  return el(`div.airframe${selected ? '.selected' : ''}${open ? '' : '.locked'}`, { onclick: open ? () => onPick(spec.id) : null }, [
    hangarPreview(renderer, spec),
    el('div.airframe-text', {}, [
      el('div.airframe-name', { text: spec.name }),
      el('div.airframe-role', { text: open ? spec.role : `LOCKED: ${RANKS[spec.unlockRank].name}` }),
      el('div.airframe-figs', { text: `STALL ${stallText} \u00b7 CRUISE ${figures.cruiseKt} KT \u00b7 ${figures.enduranceMin} MIN \u00b7 ${figures.cargo} CRATES` }),
      el('div.airframe-pips', {}, [el('span', { text: 'SPD' }), pips(spec.stats.speed), el('span', { text: 'AGI' }), pips(spec.stats.agility), el('span', { text: 'TUF' }), pips(spec.stats.toughness)]),
    ]),
  ]);
}

function refitRow(refit, career, onBuy) {
  const owned = career.owns(refit.id);
  const affordable = career.data.points >= refit.cost;
  return el(`div.refit${owned ? '.owned' : ''}`, {}, [
    el('div.refit-head', {}, [
      el('b', { text: refit.name }),
      owned
        ? el('span.refit-state', { text: 'FITTED' })
        : el(`button.buy${affordable ? '' : '.short'}`, { text: `${refit.cost} PTS`, onclick: affordable ? () => onBuy(refit.id) : null }),
    ]),
    el('div.refit-effect', { text: refit.effect }),
  ]);
}

export function buildHangarColumn(renderer, career, airframeId, onPick, onBuy) {
  return el('aside.board-hangar', {}, [
    el('div.panel-title', { text: `HANGAR \u00b7 ${AIRFRAMES.length} AIRFRAMES` }),
    ...AIRFRAMES.map((spec) => airframeCard(renderer, spec, career, spec.id === airframeId, onPick)),
    el('div.panel-title', { text: `REFITS \u00b7 ${career.data.points} PTS TO SPEND` }),
    el('div.refit-list', {}, REFITS.map((r) => refitRow(r, career, onBuy))),
  ]);
}
