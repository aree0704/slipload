// Pilot rank from medal points and feats: the ladder from new hire to chief pilot, and the
// airframes each rung unlocks.

export const RANKS = [
  { name: 'NEW HIRE', points: 0 },
  { name: 'LINE PILOT', points: 4 },
  { name: 'SENIOR PILOT', points: 9 },
  { name: 'CHECK PILOT', points: 15 },
  { name: 'CHIEF PILOT', points: 22 },
];

// points = medal points (bronze 1, silver 2, gold 3) + one per two feats
export function rankFor(points) {
  let index = 0;
  for (let i = 0; i < RANKS.length; i++) if (points >= RANKS[i].points) index = i;
  const next = RANKS[index + 1] || null;
  return { index, name: RANKS[index].name, points, next: next ? next.name : null, toNext: next ? next.points - points : 0 };
}
