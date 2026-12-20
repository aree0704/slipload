// The game's name, its one-line rule and the title built from the true counts of what is playable.

import { MISSIONS, missionTypesUsed } from '../missions/mission-list.js';
import { AIRFRAMES } from '../aircraft/airframe-hangar.js';

export const GAME_NAME = 'SLIPLOAD';
export const COMPANY = 'PELICAN POST AIR FREIGHT';
export const TAGLINE = 'UNSECURED FREIGHT SLIDES WHEN YOU BANK OR PITCH HARD: THE CG MOVES, SHE PULLS AND STALLS SOONER';
export const HOOK = 'bush freight flying where unsecured cargo slides when you bank hard, shifting the centre of gravity so she pulls, trims and stalls differently';

// Counts of what the game holds; the stages, refits and feats are filled in by their modules.
export function contentCounts(extra) {
  return Object.assign(
    {
      sorties: MISSIONS.length,
      types: missionTypesUsed().length,
      stages: new Set(MISSIONS.map((m) => m.region)).size,
      airframes: AIRFRAMES.length,
      medals: MISSIONS.length * 3,
    },
    extra || {},
  );
}

export function countStrip(counts) {
  const parts = [`${counts.sorties} SORTIES`, `${counts.stages} STAGES`, `${counts.airframes} AIRFRAMES`];
  if (counts.refits) parts.push(`${counts.refits} REFITS`);
  if (counts.feats) parts.push(`${counts.feats} FEATS`);
  parts.push(`${counts.medals} MEDALS`);
  return parts.join('  \u00b7  ');
}

export function fullTitle(counts) {
  const tail = [`${counts.sorties} sorties in ${counts.types} types`, `${counts.stages} stages`, `${counts.airframes} airframes`];
  if (counts.refits) tail.push(`${counts.refits} refits`);
  if (counts.feats) tail.push(`${counts.feats} feats`);
  return `${GAME_NAME}: ${HOOK} - ${tail.join(', ')}`;
}
