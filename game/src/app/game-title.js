// The game's name, its one-line rule and the title built from the true counts of what is playable.

import { MISSIONS, missionTypesUsed } from '../missions/mission-list.js';
import { AIRFRAMES } from '../aircraft/airframe-hangar.js';

export const GAME_NAME = 'SLIPLOAD';
export const COMPANY = 'PELICAN POST AIR FREIGHT';
export const TAGLINE = 'CARGO SLIDES. FIGHT THE ROLL.';
export const HOOK = 'freight flying where loose cargo slides in hard turns, moving the CG so she pulls and stalls sooner';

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
  // Once unlocked, any hangar selection can fly any sortie. Weather and
  // region come with the sortie, and purchased refits are fitted automatically.
  const { sorties, airframes } = counts;
  const product = `${sorties} SORTIES × ${airframes} AIRFRAMES = ${sorties * airframes} FLIGHTS`;
  const parts = [`${counts.types} TYPES`, `${counts.stages} STAGES`];
  if (counts.refits) parts.push(`${counts.refits} REFITS`);
  if (counts.feats) parts.push(`${counts.feats} FEATS`);
  parts.push(`${counts.medals} MEDALS`);
  return { product, extras: parts.join(' · ') };
}

export function fullTitle(counts) {
  const tail = [`${counts.sorties} sorties in ${counts.types} types`, `${counts.stages} stages`, `${counts.airframes} airframes`];
  if (counts.refits) tail.push(`${counts.refits} refits`);
  if (counts.feats) tail.push(`${counts.feats} feats`);
  return `${GAME_NAME}: ${HOOK} - ${tail.join(', ')}`;
}
