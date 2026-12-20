// Refits: hangar upgrades bought with career points. Each one changes real handling numbers,
// either by editing the airframe's spec (wing, engine, gear) or by a flag the flight code reads
// (the cargo net's grip, the long-range tank). The board shows each effect as numbers.

export const REFITS = [
  {
    id: 'ratchetStraps',
    name: 'RATCHET STRAPS',
    cost: 300,
    effect: 'Net grip +35%: freight holds to 32 deg of bank instead of 24',
    short: 'NET HOLDS 32 DEG',
  },
  {
    id: 'longRangeTank',
    name: 'LONG-RANGE TANK',
    cost: 250,
    effect: 'Fuel +25%: more minutes, but more mass on the wing',
    short: 'FUEL +25%',
  },
  {
    id: 'vortexGenerators',
    name: 'VORTEX GENERATORS',
    cost: 400,
    effect: 'Wing holds 2 deg more angle: stall about 3 kt slower',
    short: 'STALL -3 KT',
    apply(spec) {
      spec.alphaStall += 0.035;
    },
  },
  {
    id: 'coarseProp',
    name: 'THREE-BLADE PROP',
    cost: 450,
    effect: 'Thrust +12%: better climb with a shifted load',
    short: 'CLIMB +12%',
    apply(spec) {
      spec.staticThrust *= 1.12;
      spec.enginePower *= 1.08;
    },
  },
  {
    id: 'toughGear',
    name: 'HEAVY-DUTY GEAR',
    cost: 200,
    effect: 'Gear takes 1 m/s more sink before it is hurt',
    short: 'GEAR +1 M/S',
    apply(spec) {
      spec.gearLimit += 1;
    },
  },
  {
    id: 'droopTips',
    name: 'DROOPED WINGTIPS',
    cost: 350,
    effect: 'Wing area +5%: slower stall, a little more drag',
    short: 'AREA +5%',
    apply(spec) {
      spec.wingArea *= 1.05;
      spec.cd0 += 0.0015;
    },
  },
];

export function refitById(id) {
  return REFITS.find((r) => r.id === id) || null;
}

// A copy of the spec with the fitted refits applied (the hangar's spec is never changed).
export function refittedSpec(spec, fitted) {
  const copy = Object.assign({}, spec);
  for (const refit of REFITS) {
    if (fitted && fitted[refit.id] && refit.apply) refit.apply(copy);
  }
  return copy;
}
