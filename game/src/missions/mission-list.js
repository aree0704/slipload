// Every mission in board order, with lookups by id, number and region.

import { tessalyGates } from './canyon/m01-tessaly-gates.js';
import { bellwickSupply } from './coast/m02-bellwick-supply.js';
import { emberfallFinal } from './canyon/m03-emberfall-final.js';

export const MISSIONS = [tessalyGates, bellwickSupply, emberfallFinal].sort((a, b) => a.number - b.number);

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
