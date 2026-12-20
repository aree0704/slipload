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
    const [first, second, third, fourth, , sixth] = MISSIONS;
    const clean = { airTime: 120, distance: 7000, maxG: 1.6, lowestAgl: 40, fuelLeft: 0.05, health: { engine: 1, leftWing: 1, rightWing: 1, tail: 1, gear: 1, airframe: 1 }, touchdowns: 1, bestStreak: 0 };
    const pressOn = [{ id: 'loadShift', title: 'LOAD HAS SHIFTED', choice: 1, choiceLabel: 'PRESS ON SHIFTED', byDefault: false, quick: true }];
    career.record(sampleResult(first, 1560), pressOn, first);
    career.record(sampleResult(second, 640, { flight: clean }), [], second);
    career.record(sampleResult(third, 420, { flight: clean, landing: { grade: 'B', fpm: 110, onStrip: true, centreOffset: 1.4, total: 160 }, cargo: { carried: 6, worstShift: 0.2, slideMetres: 0, jettisoned: 0, relashed: 0 } }), [], third);
    career.record(sampleResult(fourth, 820, { cargo: { carried: 6, worstShift: 0.7, slideMetres: 1.4, jettisoned: 2, relashed: 0 } }), [], fourth);
    career.record(sampleResult(sixth, 330, { cargo: { carried: 0, worstShift: 0, slideMetres: 0, jettisoned: 0, relashed: 0 } }), [], sixth);
    // Further along: a survey, a rescue, the headland loop and the alpine final.
    const byId = (id) => MISSIONS.find((m) => m.id === id);
    career.record(sampleResult(byId('mesa-survey'), 560, { flight: clean }), [], byId('mesa-survey'));
    career.record(sampleResult(byId('reef-rescue'), 610, { cargo: { carried: 4, worstShift: 0.3, slideMetres: 0.3, jettisoned: 0, relashed: 0 } }), [], byId('reef-rescue'));
    career.record(sampleResult(byId('lighthouse-gates'), 1280), pressOn, byId('lighthouse-gates'));
    career.record(sampleResult(byId('velden-final'), 490, { flight: clean, landing: { grade: 'A', fpm: 95, onStrip: true, centreOffset: 0.8, total: 190 } }), [], byId('velden-final'));
    career.buy('ratchetStraps');
    career.buy('coarseProp');
    flow.board();
  },
};
