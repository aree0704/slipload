// Board scene: the mission board part-way through a career. The record is built by feeding the
// career store real sortie results shaped like the ones the rules produce (two sorties medalled,
// one landing scored), then buying a refit with the points, so ranks, feats and prices on screen
// come from the career code itself.

import { MISSIONS } from '../missions/mission-list.js';
import { medalFor } from '../mission-types/medals.js';

function sampleResult(mission, score, extra) {
  return Object.assign(
    {
      missionId: mission.id,
      airframeId: mission.airframe,
      success: true,
      reason: 'SORTIE COMPLETE',
      score,
      medal: medalFor(mission, score, true),
      rows: [],
      landing: null,
      crash: null,
      time: 90,
      events: {},
      flight: { airTime: 90, distance: 6000, maxG: 1.9, lowestAgl: 12, fuelLeft: 0.4, health: { engine: 1, leftWing: 0.71, rightWing: 1, tail: 1, gear: 1, airframe: 1 }, touchdowns: 0, bestStreak: 4 },
      cargo: { carried: 6, worstShift: 1, slideMetres: 1.6, jettisoned: 0, relashed: 0 },
      diverted: false,
    },
    extra || {},
  );
}

export const boardScene = {
  screen: 'board',
  prepare(app, flow) {
    const career = flow.career;
    const [first, second] = MISSIONS;
    career.record(sampleResult(first, 1180), [{ id: 'loadShift', title: 'LOAD HAS SHIFTED', choice: 1, choiceLabel: 'PRESS ON SHIFTED', byDefault: false, quick: true }], first);
    career.record(sampleResult(second, 640, { flight: { airTime: 120, distance: 7000, maxG: 1.6, lowestAgl: 40, fuelLeft: 0.05, health: { engine: 1, leftWing: 1, rightWing: 1, tail: 1, gear: 1, airframe: 1 }, touchdowns: 0, bestStreak: 0 } }), [], second);
    career.buy('ratchetStraps');
    flow.board();
  },
};
