// The mission types: for each, the rule factory, its board label, icon glyph and one-line rule.

import { createRingCourseRule } from './ring-course.js';
import { createAirDropRule } from './air-drop.js';
import { createApproachLandingRule } from './approach-landing.js';

export const RULE_FACTORIES = {
  ringCourse: createRingCourseRule,
  airDrop: createAirDropRule,
  ferryLanding: createApproachLandingRule,
};

export const MISSION_TYPE_INFO = {
  ringCourse: { label: 'RING COURSE', icon: 'ring', color: '#ff4fb0', rule: 'Gates in order; streak multiplies the score.' },
  airDrop: { label: 'AIR DROP', icon: 'crate', color: '#ffd23c', rule: 'Crates on the marks; lead the wind drift.' },
  ferryLanding: { label: 'FERRY & LAND', icon: 'runway', color: '#58e1ff', rule: 'Fly the legs, land on the strip; touchdown scored.' },
};

export function missionTypeIds() {
  return Object.keys(RULE_FACTORIES);
}
