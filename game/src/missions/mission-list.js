// Every mission in board order, with lookups by id, number and region.

import { tessalyGates } from './canyon/m01-tessaly-gates.js';
import { bellwickSupply } from './coast/m02-bellwick-supply.js';
import { emberfallFinal } from './canyon/m03-emberfall-final.js';
import { cinderNarrowsRun } from './canyon/m04-cinder-narrows-run.js';
import { rimrockShuttle } from './canyon/m05-rimrock-shuttle.js';
import { emberPinesFire } from './canyon/m06-ember-pines-fire.js';
import { mesaSurvey } from './canyon/m07-mesa-survey.js';
import { deadStickEmberfall } from './canyon/m08-dead-stick-emberfall.js';
import { upperReachGates } from './canyon/m09-upper-reach-gates.js';
import { reefRescue } from './coast/m10-reef-rescue.js';
import { headlandFires } from './coast/m11-headland-fires.js';
import { reefSurvey } from './coast/m12-reef-survey.js';
import { bellwickGlide } from './coast/m13-bellwick-glide.js';
import { lighthouseGates } from './coast/m14-lighthouse-gates.js';
import { amarelCrosswind } from './coast/m15-amarel-crosswind.js';
import { islandDrop } from './coast/m16-island-drop.js';
import { veldenFinal } from './alpine/m17-velden-final.js';
import { hollinLakeFires } from './alpine/m18-hollin-lake-fires.js';
import { shelfShuttle } from './alpine/m19-shelf-shuttle.js';
import { valleyGates } from './alpine/m20-valley-gates.js';
import { coldharbourDusting } from './farmland/m21-coldharbour-dusting.js';
import { riverMeadows } from './farmland/m22-river-meadows.js';
import { downsDelivery } from './farmland/m23-downs-delivery.js';
import { coldharbourGrass } from './farmland/m24-coldharbour-grass.js';
import { spruceSlalom } from './alpine/m25-spruce-slalom.js';
import { hedgerowSlalom } from './farmland/m26-hedgerow-slalom.js';

export const MISSIONS = [
  tessalyGates,
  bellwickSupply,
  emberfallFinal,
  cinderNarrowsRun,
  rimrockShuttle,
  emberPinesFire,
  mesaSurvey,
  deadStickEmberfall,
  upperReachGates,
  reefRescue,
  headlandFires,
  reefSurvey,
  bellwickGlide,
  lighthouseGates,
  amarelCrosswind,
  islandDrop,
  veldenFinal,
  hollinLakeFires,
  shelfShuttle,
  valleyGates,
  coldharbourDusting,
  riverMeadows,
  downsDelivery,
  coldharbourGrass,
  spruceSlalom,
  hedgerowSlalom,
].sort((a, b) => a.number - b.number);

export function missionById(id) {
  return MISSIONS.find((m) => m.id === id) || MISSIONS[0];
}

export function missionByNumber(number) {
  return MISSIONS.find((m) => m.number === number) || MISSIONS[0];
}

export function missionsInRegion(regionId) {
  return MISSIONS.filter((m) => m.region === regionId);
}

export function missionCount() {
  return MISSIONS.length;
}

export function missionTypesUsed() {
  return [...new Set(MISSIONS.map((m) => m.type))];
}
