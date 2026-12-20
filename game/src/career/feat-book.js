// The feat book: every feat in one list and the check run after each sortie.

import { CARGO_FEATS } from './feats-cargo.js';
import { FLYING_FEATS } from './feats-flying.js';
import { CAREER_FEATS } from './feats-career.js';
import { TYPE_FEATS } from './feats-types.js';

export const FEATS = [...CARGO_FEATS, ...FLYING_FEATS, ...TYPE_FEATS, ...CAREER_FEATS];

// Returns the feats newly earned by this sortie (career already holds the sortie's record).
export function checkFeats(result, decisions, career) {
  const earned = [];
  for (const feat of FEATS) {
    if (career.data.feats[feat.id]) continue;
    let ok = false;
    try {
      ok = !!feat.test(result, decisions, career);
    } catch (err) {
      ok = false;
    }
    if (ok) earned.push(feat);
  }
  return earned;
}
