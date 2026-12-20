// The screenshot scenes: which sortie, which camera, how the autopilot is driven and for how
// many steps. Every number on screen comes from the rules running for those steps.

import { coverScene } from './scene-cover.js';
import { coastDropScene } from './scene-coast-drop.js';
import { cockpitFinalScene } from './scene-cockpit-final.js';
import { boardScene } from './scene-board.js';
import { farmDustingScene } from './scene-farm-dusting.js';
import { debriefScene } from './scene-debrief.js';
import { pauseScene } from './scene-pause.js';

export const SHOT_SCENES = {
  cover: coverScene,
  coast: coastDropScene,
  cockpit: cockpitFinalScene,
  board: boardScene,
  farm: farmDustingScene,
  debrief: debriefScene,
  pause: pauseScene,
};

export function shotSceneNames() {
  return Object.keys(SHOT_SCENES);
}
