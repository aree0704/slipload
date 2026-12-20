// Feats about stick, throttle and the landing: streaks, smooth touchdowns, care of the airframe.

export const FLYING_FEATS = [
  { id: 'firstSortie', name: 'ON THE BOOKS', text: 'Finish your first sortie', test: (r) => r.success },
  { id: 'streak3', name: 'THREAD THREE', text: 'Fly a x3 ring streak', test: (r) => r.flight.bestStreak >= 3 },
  { id: 'streak5', name: 'NEEDLEWORK', text: 'Fly a x5 ring streak', test: (r) => r.flight.bestStreak >= 5 },
  { id: 'butter', name: 'BUTTER', text: 'Touch down under 120 ft/min', test: (r) => !!r.landing && r.landing.fpm < 120 },
  { id: 'centreline', name: 'ON THE PAINT', text: 'Touch down within 2 m of the centreline', test: (r) => !!r.landing && r.landing.onStrip && r.landing.centreOffset < 2 },
  { id: 'greaser', name: 'GREASER', text: 'Score an A landing', test: (r) => !!r.landing && r.landing.grade === 'A' },
  { id: 'cleanAirframe', name: 'NOT A SCRATCH', text: 'Finish with every part at 100%', test: (r) => r.success && Object.values(r.flight.health).every((v) => v >= 0.999) },
  { id: 'lowAndFast', name: 'RIVER RUNNER', text: 'Fly below 15 m above ground on a sortie you finish', test: (r) => r.success && r.flight.lowestAgl < 15 },
  { id: 'gentle', name: 'GENTLE HANDS', text: 'Finish with peak load under 2 g', test: (r) => r.success && r.flight.maxG < 2 },
  { id: 'fumes', name: 'ON FUMES', text: 'Finish with under 8% fuel', test: (r) => r.success && r.flight.fuelLeft < 0.08 },
];
