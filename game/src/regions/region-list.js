// The stages of the charter map, in board order.

import { canyonRegion } from './canyon/canyon-region.js';

export const REGIONS = [canyonRegion];

export function regionById(id) {
  return REGIONS.find((r) => r.id === id) || REGIONS[0];
}

export function regionIds() {
  return REGIONS.map((r) => r.id);
}
