// Debrief: what happened (success, the crash cause or the landing grade), the score ledger, the
// medal, the decisions taken, what the freight did, feats earned and rank.

import { el } from './screen-manager.js';
import { medalCanvas } from './type-icons.js';
import { MEDAL_COLORS, medalLabel } from '../mission-types/medals.js';

function landingBlock(landing) {
  if (!landing) return null;
  return el('div.debrief-block', {}, [
    el('div.panel-title', { text: `LANDING ${landing.grade} \u00b7 ${landing.total} PTS` }),
    el('div.debrief-line', { text: `${landing.fpm} FT/MIN \u00b7 ${landing.speedKt} KT \u00b7 ${landing.onStrip ? `${landing.centreOffset.toFixed(1)} M OFF CENTRE` : landing.stripName.toUpperCase()}` }),
  ]);
}

function freightBlock(cargo) {
  if (!cargo || !cargo.carried) return null;
  return el('div.debrief-block', {}, [
    el('div.panel-title', { text: 'FREIGHT' }),
    el('div.debrief-line', { text: `WORST SHIFT ${Math.round(cargo.worstShift * 100)}% OF LIMIT \u00b7 SLID ${cargo.slideMetres.toFixed(1)} M` }),
    el('div.debrief-line', { text: `JETTISONED ${cargo.jettisoned} \u00b7 RE-LASHED ${cargo.relashed}` }),
  ]);
}

function decisionBlock(decisions) {
  if (!decisions.length) return null;
  return el('div.debrief-block', {}, [
    el('div.panel-title', { text: `DECISIONS ${decisions.length}` }),
    ...decisions.map((d) => el('div.debrief-line', { text: `${d.title}: ${d.choiceLabel}${d.byDefault ? ' (TIMED OUT)' : ''}` })),
  ]);
}

// summary: { mission, result, outcome: career.record(...), decisions }
export function buildDebriefScreen(summary, actions) {
  const { mission, result, outcome, decisions } = summary;
  const medal = outcome ? outcome.medal : result.medal;
  return el('div.debrief', {}, [
    el('div.debrief-card', {}, [
      el('div.debrief-head', {}, [
        el('div', {}, [
          el('div.debrief-mission', { text: `SORTIE ${String(mission.number).padStart(2, '0')} \u00b7 ${mission.name}` }),
          el(`div.debrief-reason${result.success ? '.good' : '.bad'}`, { text: result.reason }),
        ]),
        medalCanvas(result.medal, MEDAL_COLORS[result.medal], 56),
      ]),
      el('div.debrief-cols', {}, [
        el('div.debrief-ledger', {}, [
          el('div.panel-title', { text: 'SCORE' }),
          ...result.rows.map((r) => el('div.ledger-row', {}, [el('span', { text: r.label }), el('b', { text: r.points > 0 ? `+${r.points}` : String(r.points) })])),
          el('div.ledger-total', {}, [el('span', { text: result.success ? 'TOTAL' : 'TOTAL (x0.25, NOT FINISHED)' }), el('b', { text: String(result.score) })]),
          el('div.debrief-medal', { text: `${medalLabel(result.medal)} \u00b7 BEST ON BOARD ${medalLabel(medal)}` }),
        ]),
        el('div.debrief-side', {}, [
          landingBlock(result.landing),
          freightBlock(result.cargo),
          decisionBlock(decisions),
          outcome && outcome.feats.length ? el('div.debrief-block.feats-won', {}, [el('div.panel-title', { text: 'FEATS EARNED' }), ...outcome.feats.map((f) => el('div.debrief-line', { text: `${f.name}: ${f.text}` }))]) : null,
          outcome ? el('div.debrief-line.rank', { text: `${outcome.promoted ? 'PROMOTED: ' : 'RANK '}${outcome.rank.name} \u00b7 +${outcome.pointsEarned} PTS FOR REFITS` }) : null,
        ]),
      ]),
      el('div.debrief-actions', {}, [
        el('button.fly', { text: 'MISSION BOARD  [ENTER]', onclick: actions.board }),
        el('button.plain', { text: 'FLY AGAIN  [BACKSPACE]', onclick: actions.restart }),
      ]),
    ]),
  ]);
}
