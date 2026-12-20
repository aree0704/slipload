// Shape of the PP-2 Skimmer: a deeper high-wing cabin riding on twin floats with spreader bars.

export const skimmerBlueprint = {
  fuselage: [
    { z: -3.0, w: 0.86, h: 0.9, y: -0.05 },
    { z: -2.55, w: 1.22, h: 1.24, y: -0.02 },
    { z: -1.45, w: 1.34, h: 1.4, y: 0 },
    { z: -0.8, w: 1.42, h: 1.76, y: 0.16 },
    { z: 1.3, w: 1.38, h: 1.74, y: 0.16 },
    { z: 2.8, w: 0.9, h: 1.05, y: 0.2 },
    { z: 5.6, w: 0.18, h: 0.38, y: 0.34 },
  ],
  cowlRing: { z: -2.72, w: 1.24, h: 1.26, length: 0.36 },
  stripe: { from: -2.4, to: 5.0, y: -0.04, height: 0.24 },
  wing: { y: 1.02, z: -1.0, rootX: 0.0, halfSpan: 6.2, rootChord: 1.9, tipChord: 1.35, thickness: 0.26, dihedralDeg: 1.5, sweep: 0.05, tipAccent: 0.9 },
  struts: [
    { from: [0.66, -0.56, -0.5], to: [3.0, 0.95, -0.45] },
    { from: [0.66, -0.56, 0.35], to: [3.0, 0.95, 0.3] },
  ],
  stabiliser: { y: 0.4, z: 4.3, halfSpan: 2.1, rootChord: 1.2, tipChord: 0.8 },
  fin: { y: 0.45, z: 4.0, height: 1.95, rootChord: 1.6, tipChord: 0.8 },
  props: [{ x: 0, y: -0.05, z: -3.03, radius: 1.12 }],
  nacelles: [],
  gear: {
    type: 'floats',
    floatX: 1.35,
    floatY: -1.78,
    floatLength: 6.0,
    floatWidth: 0.78,
    floatHeight: 0.86,
    floatZ: -0.4,
    strutTop: [0.6, -0.6],
  },
  windows: {
    windshield: { z: -1.0, y: 0.56, w: 1.3, h: 0.66, tilt: -0.6 },
    side: [
      { z: -0.25, y: 0.5, length: 1.0, h: 0.54, w: 1.45 },
      { z: 0.9, y: 0.5, length: 0.9, h: 0.5, w: 1.41 },
    ],
  },
  registrationZ: 3.2,
  registrationY: 0.28,
  registrationHalfWidth: 0.42,
  eye: [0, 0.68, -0.45],
  panelZ: -1.02,
};
