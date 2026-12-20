// The mission types: for each, the rule factory, its board label, icon glyph and one-line rule.

import { createRingCourseRule } from './ring-course.js';
import { createAirDropRule } from './air-drop.js';
import { createApproachLandingRule } from './approach-landing.js';
import { createCanyonRunRule } from './canyon-run.js';
import { createFreightShuttleRule } from './freight-shuttle.js';
import { createWaterBombingRule } from './water-bombing.js';
import { createSeaRescueRule } from './sea-rescue.js';
import { createPhotoSurveyRule } from './photo-survey.js';
import { createEngineOutGlideRule } from './engine-out-glide.js';
import { createCropDustingRule } from './crop-dusting.js';
import { createCargoSlalomRule } from './cargo-slalom.js';

export const RULE_FACTORIES = {
  ringCourse: createRingCourseRule,
  airDrop: createAirDropRule,
  ferryLanding: createApproachLandingRule,
  canyonRun: createCanyonRunRule,
  freightShuttle: createFreightShuttleRule,
  waterBombing: createWaterBombingRule,
  seaRescue: createSeaRescueRule,
  photoSurvey: createPhotoSurveyRule,
  engineOut: createEngineOutGlideRule,
  cropDusting: createCropDustingRule,
  cargoSlalom: createCargoSlalomRule,
};

export const MISSION_TYPE_INFO = {
  ringCourse: { short: 'RINGS', label: 'RING COURSE', icon: 'ring', color: '#ff4fb0', rule: 'Gates in order; streak multiplies the score.' },
  airDrop: { short: 'AIR DROP', label: 'AIR DROP', icon: 'crate', color: '#ffd23c', rule: 'Crates on the marks; lead the wind drift.' },
  ferryLanding: { short: 'LANDING', label: 'FERRY & LAND', icon: 'runway', color: '#58e1ff', rule: 'Fly the legs, land on the strip; touchdown scored.' },
  canyonRun: { short: 'LOW RUN', label: 'CANYON RUN', icon: 'ceiling', color: '#4ef08a', rule: 'Stay under the height ceiling; points per second low, lost when seen.' },
  freightShuttle: { short: 'SHUTTLE', label: 'SHUTTLE', icon: 'shuttle', color: '#ff9f43', rule: 'Land and stop to load or deliver; each leg flies with what is aboard.' },
  waterBombing: { short: 'FIRE', label: 'WATER BOMB', icon: 'water', color: '#3fa9ff', rule: 'Skim to scoop, drop on fires; the water sloshes sooner than freight.' },
  seaRescue: { short: 'RESCUE', label: 'SEA RESCUE', icon: 'raft', color: '#ff5a4f', rule: 'Find swimmers by flare, drop rafts within their reach.' },
  photoSurvey: { short: 'SURVEY', label: 'PHOTO SURVEY', icon: 'camera', color: '#b58cff', rule: 'Pass each frame inside the heading, height and bank box.' },
  engineOut: { short: 'GLIDE', label: 'ENGINE OUT', icon: 'glide', color: '#ffd84a', rule: 'The engine quits; glide the load to a strip, lighten to stretch it.' },
  cropDusting: { short: 'DUSTING', label: 'CROP DUSTING', icon: 'spray', color: '#9be15d', rule: 'Boom on over the lanes at 6-26 ft; the hopper sloshes and empties as you spray.' },
  cargoSlalom: { short: 'SLALOM', label: 'CARGO SLALOM', icon: 'slalom', color: '#ff8a3d', rule: 'Weave the gates in a slack net; each pays for how centred the load is.' },
};

export function missionTypeIds() {
  return Object.keys(RULE_FACTORIES);
}
