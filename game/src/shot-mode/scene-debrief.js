// Debrief scene (a check, not one of the four screenshots): a finished landing sortie shaped like
// the rule's own result goes through the screen flow, so the career records it and the debrief
// shows the ledger, landing, freight, decisions and feats exactly as after a real flight.

import { missionById } from '../missions/mission-list.js';
import { medalFor } from '../mission-types/medals.js';

export const debriefScene = {
  screen: 'debrief',
  prepare(app, flow) {
    const mission = missionById('velden-final');
    const rows = [
      { label: 'Glideslope time', points: 164 },
      { label: 'Landing B', points: 160 },
      { label: 'Load stayed put', points: 40 },
      { label: 'No damage', points: 60 },
    ];
    const score = rows.reduce((s, r) => s + r.points, 0);
    const result = {
      missionId: mission.id,
      airframeId: 'dunlin',
      success: true,
      reason: 'LANDED AT VELDEN MEADOW',
      score,
      medal: medalFor(mission, score, true),
      rows,
      landing: { grade: 'B', total: 160, fpm: 140, speedKt: 61, centreOffset: 1.6, onStrip: true, stripName: 'VELDEN MEADOW' },
      crash: null,
      time: 74,
      events: {},
      flight: { airTime: 74, distance: 3100, maxG: 1.4, lowestAgl: 0, fuelLeft: 0.44, health: { engine: 1, leftWing: 1, rightWing: 1, tail: 1, gear: 1, airframe: 1 }, touchdowns: 1, bestStreak: 0 },
      cargo: { carried: 5, worstShift: 0.31, slideMetres: 0.4, jettisoned: 0, relashed: 0 },
      diverted: false,
    };
    const decisions = [{ id: 'loadShift', title: 'LOAD HAS SHIFTED', choice: 1, choiceLabel: 'PRESS ON SHIFTED', byDefault: true, quick: false }];
    flow.result(result, { mission, decisions: { history: decisions } });
  },
};
