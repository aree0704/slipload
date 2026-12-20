// Feats for the mission types: each reads the events a rule counted during the sortie
// (fires out, rafts on target, lanes sprayed, sharp frames, a dead-stick landing...).

const ev = (r, key) => (r.events && r.events[key]) || 0;

export const TYPE_FEATS = [
  { id: 'firefighter', name: 'FIREFIGHTER', text: 'Put out three fires in one sortie', test: (r) => ev(r, 'firesOut') >= 3 },
  { id: 'lifeline', name: 'LIFELINE', text: 'Get a raft to every swimmer', test: (r) => r.success && /ALL .* SWIMMERS SAFE/.test(r.reason) },
  { id: 'cleanRows', name: 'CLEAN ROWS', text: 'Spray a whole field', test: (r) => r.success && /FIELD SPRAYED/.test(r.reason) },
  { id: 'sharpShooter', name: 'SHARP SHOOTER', text: 'Five sharp survey frames in one sortie', test: (r) => ev(r, 'sharpFrames') >= 5 },
  { id: 'deadStick', name: 'DEAD STICK', text: 'Land on the strip with the engine out', test: (r) => r.success && ev(r, 'deadStick') >= 1 },
  { id: 'ghost', name: 'GHOST', text: 'Finish a canyon run never seen above the ceiling', test: (r) => ev(r, 'neverSeen') >= 1 },
  { id: 'teamster', name: 'TEAMSTER', text: 'Deliver six crates on a shuttle', test: (r) => ev(r, 'delivered') >= 6 },
  { id: 'levelHead', name: 'LEVEL HEAD', text: 'Pass five slalom gates with the load centred', test: (r) => ev(r, 'balancedGates') >= 5 },
];
