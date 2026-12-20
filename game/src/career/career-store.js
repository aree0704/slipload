// The career record: best medal and score per sortie, feats, points to spend, refits owned and
// fitted, sorties flown. Saved in localStorage; a shot or a test can use a fresh in-memory one.

import { MISSIONS } from '../missions/mission-list.js';
import { MEDAL_POINTS, betterMedal } from '../mission-types/medals.js';
import { REFITS, refitById } from './refit-catalogue.js';
import { FEATS, checkFeats } from './feat-book.js';
import { rankFor } from './pilot-rank.js';

const STORAGE_KEY = 'slipload-career-v1';

function emptyRecord() {
  return { best: {}, feats: {}, points: 0, refits: {}, flown: 0, stages: {} };
}

function loadRecord(storage) {
  if (!storage) return emptyRecord();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    return raw ? Object.assign(emptyRecord(), JSON.parse(raw)) : emptyRecord();
  } catch (err) {
    return emptyRecord();
  }
}

export function createCareer(options) {
  const storage = options && options.memoryOnly ? null : safeStorage();
  const data = options && options.record ? Object.assign(emptyRecord(), options.record) : loadRecord(storage);
  const career = {
    data,
    missionCount: MISSIONS.length,
    stageCount: new Set(MISSIONS.map((m) => m.region)).size,
    save() {
      if (storage) storage.setItem(STORAGE_KEY, JSON.stringify(data));
    },
    medalOf(missionId) {
      return data.best[missionId] ? data.best[missionId].medal : 'none';
    },
    medalsByNumber() {
      const out = {};
      MISSIONS.forEach((m, i) => (out[i + 1] = this.medalOf(m.id)));
      return out;
    },
    countMedals(kind) {
      return MISSIONS.filter((m) => this.medalOf(m.id) === kind).length;
    },
    medalledCount() {
      return MISSIONS.filter((m) => this.medalOf(m.id) !== 'none').length;
    },
    stagesFlown() {
      return Object.keys(data.stages).length;
    },
    medalPoints() {
      return MISSIONS.reduce((sum, m) => sum + MEDAL_POINTS[this.medalOf(m.id)], 0);
    },
    featCount() {
      return Object.keys(data.feats).length;
    },
    rank() {
      return rankFor(this.medalPoints() + Math.floor(this.featCount() / 2));
    },
    refitCount() {
      return Object.keys(data.refits).length;
    },
    owns(refitId) {
      return !!data.refits[refitId];
    },
    // Buys a refit with points; returns true when bought.
    buy(refitId) {
      const refit = refitById(refitId);
      if (!refit || data.refits[refitId] || data.points < refit.cost) return false;
      data.points -= refit.cost;
      data.refits[refitId] = true;
      this.save();
      return true;
    },
    // Every owned refit is fitted to every airframe (the hangar crew moves them across).
    fittedRefits() {
      return Object.assign({}, data.refits);
    },
    fittedRefitNames() {
      return REFITS.filter((r) => data.refits[r.id]).map((r) => r.short);
    },
    airframeUnlocked(spec) {
      return this.rank().index >= (spec.unlockRank || 0);
    },
    isUnlocked(mission) {
      const index = MISSIONS.indexOf(mission);
      if (index <= 0) return true;
      const previous = MISSIONS[index - 1];
      return !!data.best[previous.id] || this.medalOf(previous.id) !== 'none' || data.flown >= index;
    },
    // Adds a finished sortie; returns { medal, improved, pointsEarned, feats, rank }.
    record(result, decisions, mission) {
      data.flown += 1;
      const previous = data.best[result.missionId];
      const medal = previous ? betterMedal(previous.medal, result.medal) : result.medal;
      const bestScore = Math.max(previous ? previous.score : 0, result.score);
      data.best[result.missionId] = { medal, score: bestScore };
      if (result.success) data.stages[mission.region] = true;
      const pointsEarned = Math.max(0, result.score);
      data.points += pointsEarned;
      const rankBefore = this.rank().name;
      const feats = checkFeats(result, decisions, this);
      for (const feat of feats) data.feats[feat.id] = true;
      this.save();
      const rank = this.rank();
      return { medal, improved: !previous || bestScore > previous.score, pointsEarned, feats, rank, promoted: rank.name !== rankBefore };
    },
  };
  return career;
}

function safeStorage() {
  try {
    return window.localStorage;
  } catch (err) {
    return null;
  }
}

export const FEAT_TOTAL = FEATS.length;
export const REFIT_TOTAL = REFITS.length;
