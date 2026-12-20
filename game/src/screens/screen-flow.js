// The game's flow between screens: title -> mission board -> sortie -> (pause) -> debrief ->
// board. Owns the career record, records each finished sortie once, and handles the keys that
// work on the menus (ENTER, BACKSPACE, ESC).

import { createScreenManager } from './screen-manager.js';
import { buildTitleScreen } from './title-screen.js';
import { buildMissionBoard } from './mission-board.js';
import { buildPauseScreen } from './pause-screen.js';
import { buildDebriefScreen } from './debrief-screen.js';
import { placeBackdropCamera } from './backdrop-view.js';
import { createCareer, FEAT_TOTAL, REFIT_TOTAL } from '../career/career-store.js';
import { MISSIONS, missionById } from '../missions/mission-list.js';
import { airframeById } from '../aircraft/airframe-hangar.js';
import { contentCounts, countStrip } from '../app/game-title.js';

export function createScreenFlow(app, root, options) {
  const screens = createScreenManager(root);
  const career = createCareer(options);
  app.career = career;
  app.extraCounts = { refits: REFIT_TOTAL, feats: FEAT_TOTAL };
  let selectedId = MISSIONS[0].id;
  let airframeId = null;
  let recorded = false;
  let backdropTime = 0;

  function counts() {
    return contentCounts(app.extraCounts);
  }

  function pilotAirframe(mission) {
    const chosen = airframeId ? airframeById(airframeId) : null;
    return chosen && career.airframeUnlocked(chosen) ? chosen.id : mission.airframe;
  }

  const flow = {
    screens,
    career,
    title() {
      app.endSortie();
      app.loadRegion(missionById(selectedId).region);
      screens.show('title', buildTitleScreen(countStrip(counts()), () => flow.board()));
    },
    board() {
      app.endSortie();
      app.loadRegion(missionById(selectedId).region);
      const mission = missionById(selectedId);
      screens.show(
        'board',
        buildMissionBoard({
          renderer: app.renderer,
          career,
          counts: counts(),
          countStrip: countStrip(counts()),
          selectedId,
          airframeId: pilotAirframe(mission),
          onSelect(m) {
            selectedId = m.id;
            flow.board();
          },
          onFly: (m) => flow.fly(m.id),
          onBuy(refitId) {
            career.buy(refitId);
            flow.board();
          },
          onAirframe(id) {
            airframeId = id;
            flow.board();
          },
        }),
      );
    },
    fly(missionId) {
      selectedId = missionId;
      screens.hide();
      recorded = false;
      const mission = missionById(missionId);
      app.startSortie(missionId, { seed: 1, airframeId: pilotAirframe(mission) });
    },
    pause() {
      if (!app.session || screens.current) return;
      app.setPaused(true);
      screens.show('pause', buildPauseScreen(app.session.mission.name, { resume: flow.resume, restart: flow.restart, board: flow.board }));
    },
    resume() {
      if (screens.current !== 'pause') return;
      screens.hide();
      app.setPaused(false);
    },
    restart() {
      if (app.session) flow.fly(app.session.mission.id);
      else flow.fly(selectedId);
    },
    result(result, session) {
      if (recorded) return;
      recorded = true;
      app.setPaused(true);
      const mission = session.mission;
      const decisions = session.decisions.history.slice();
      const outcome = career.record(result, decisions, mission);
      screens.show('debrief', buildDebriefScreen({ mission, result, outcome, decisions }, { board: flow.board, restart: flow.restart }));
    },
    // Menu keys and the backdrop camera, once per frame.
    frame(dt) {
      const kb = app.keyboard;
      const current = screens.current;
      if (!app.session) {
        backdropTime += dt;
        if (app.world) placeBackdropCamera(app.camera, app.world, backdropTime);
      }
      if (!current) return;
      if (kb.anyPressed(['Enter', 'NumpadEnter'])) {
        if (current === 'title') flow.board();
        else if (current === 'board') flow.fly(selectedId);
        else if (current === 'debrief') flow.board();
      } else if (kb.anyPressed(['Backspace']) && (current === 'debrief' || current === 'pause')) {
        flow.restart();
      }
    },
  };

  app.handlers.pause = flow.pause;
  app.handlers.resume = flow.resume;
  app.handlers.restart = flow.restart;
  app.handlers.result = flow.result;
  app.handlers.frame = flow.frame;
  return flow;
}
