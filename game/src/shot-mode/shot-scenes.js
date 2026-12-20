// The screenshot scenes: which sortie, which camera, how the autopilot is driven and for how
// many steps. Every number on screen comes from the rules running for those steps.

import { coverScene } from './scene-cover.js';

export const SHOT_SCENES = {
  cover: coverScene,
};

export function shotSceneNames() {
  return Object.keys(SHOT_SCENES);
}
