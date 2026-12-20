// Feats about the career as a whole: medals collected, stages flown, refits bought.
// These read the career record after the sortie has been added to it.

export const CAREER_FEATS = [
  { id: 'firstGold', name: 'GOLD STANDARD', text: 'Win a gold medal', test: (r, d, c) => c.countMedals('gold') >= 1 },
  { id: 'allBronze', name: 'FULL ROSTER', text: 'Medal on every sortie', test: (r, d, c) => c.medalledCount() >= c.missionCount },
  { id: 'allGold', name: 'CHIEF PILOT', text: 'Gold on every sortie', test: (r, d, c) => c.countMedals('gold') >= c.missionCount },
  { id: 'bothStages', name: 'COAST TO CANYON', text: 'Finish a sortie in every stage', test: (r, d, c) => c.stagesFlown() >= c.stageCount },
  { id: 'firstRefit', name: 'HANGAR RAT', text: 'Buy a refit', test: (r, d, c) => c.refitCount() >= 1 },
  { id: 'threeRefits', name: 'WELL FITTED', text: 'Own three refits', test: (r, d, c) => c.refitCount() >= 3 },
  { id: 'tenSorties', name: 'REGULAR', text: 'Fly ten sorties', test: (r, d, c) => c.data.flown >= 10 },
];
