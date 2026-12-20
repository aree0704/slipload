// Medals: turns a mission score into bronze, silver or gold against the mission's thresholds.

export const MEDAL_ORDER = ['none', 'bronze', 'silver', 'gold'];
export const MEDAL_COLORS = { none: '#5d6b7c', bronze: '#d08a4a', silver: '#dfe7ee', gold: '#ffd23c' };
export const MEDAL_POINTS = { none: 0, bronze: 1, silver: 2, gold: 3 };

export function medalFor(mission, score, success) {
  if (!success) return 'none';
  const m = mission.medals;
  if (score >= m.gold) return 'gold';
  if (score >= m.silver) return 'silver';
  if (score >= m.bronze) return 'bronze';
  return 'none';
}

export function betterMedal(a, b) {
  return MEDAL_ORDER.indexOf(a) >= MEDAL_ORDER.indexOf(b) ? a : b;
}

export function nextMedalTarget(mission, score) {
  const m = mission.medals;
  if (score < m.bronze) return { medal: 'bronze', need: m.bronze - score };
  if (score < m.silver) return { medal: 'silver', need: m.silver - score };
  if (score < m.gold) return { medal: 'gold', need: m.gold - score };
  return null;
}

export function medalLabel(medal) {
  return medal === 'none' ? 'NO MEDAL' : `${medal.toUpperCase()} MEDAL`;
}
