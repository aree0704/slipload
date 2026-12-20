// The mission types: for each, the rule factory, its board label, icon glyph and one-line rule.

import { createRingCourseRule } from './ring-course.js';

export const RULE_FACTORIES = {
  ringCourse: createRingCourseRule,
};

export const MISSION_TYPE_INFO = {
  ringCourse: { label: 'RING COURSE', icon: 'ring', color: '#ff4fb0', rule: 'Gates in order; streak multiplies the score.' },
};

export function missionTypeIds() {
  return Object.keys(RULE_FACTORIES);
}
