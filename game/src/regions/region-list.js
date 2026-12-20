// The stages of the charter map, in board order.

import { canyonRegion } from './canyon/canyon-region.js';
import { coastRegion } from './coast/coast-region.js';
import { alpineRegion } from './alpine/alpine-region.js';
import { farmlandRegion } from './farmland/farmland-region.js';

export const REGIONS = [canyonRegion, coastRegion, alpineRegion, farmlandRegion];

export function regionById(id) {
  return REGIONS.find((r) => r.id === id) || REGIONS[0];
}

export function regionIds() {
  return REGIONS.map((r) => r.id);
}
