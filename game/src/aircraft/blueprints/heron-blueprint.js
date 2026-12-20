// Shape of the PP-3 Twin Heron: a sleek low-wing twin with wing nacelles and retractable tricycle gear.

export const heronBlueprint = {
  fuselage: [
    { z: -4.2, w: 0.3, h: 0.36, y: -0.1 },
    { z: -3.3, w: 1.0, h: 0.98, y: -0.02 },
    { z: -2.0, w: 1.4, h: 1.36, y: 0.08 },
    { z: -1.2, w: 1.5, h: 1.62, y: 0.2 },
    { z: 1.8, w: 1.46, h: 1.6, y: 0.2 },
    { z: 3.6, w: 0.95, h: 1.05, y: 0.28 },
    { z: 6.4, w: 0.18, h: 0.4, y: 0.42 },
  ],
  cowlRing: null,
  stripe: { from: -3.4, to: 5.6, y: 0.02, height: 0.22 },
  wing: { y: -0.42, z: -1.1, rootX: 0.0, halfSpan: 6.6, rootChord: 2.3, tipChord: 1.2, thickness: 0.3, dihedralDeg: 5.5, sweep: 0.25, tipAccent: 0.9 },
  struts: [],
  stabiliser: { y: 0.55, z: 5.0, halfSpan: 2.4, rootChord: 1.3, tipChord: 0.75 },
  fin: { y: 0.55, z: 4.5, height: 2.2, rootChord: 1.9, tipChord: 0.85 },
  props: [
    { x: 2.15, y: -0.12, z: -2.45, radius: 1.0 },
    { x: -2.15, y: -0.12, z: -2.45, radius: 1.0 },
  ],
  nacelles: [
    { x: 2.15, y: -0.18, zFront: -2.4, zBack: 1.1, w: 0.82, h: 0.86 },
    { x: -2.15, y: -0.18, zFront: -2.4, zBack: 1.1, w: 0.82, h: 0.86 },
  ],
  gear: {
    type: 'tricycle',
    legTop: [2.15, -0.5, -0.2],
    wheel: [2.15, -1.42, -0.2],
    wheelRadius: 0.33,
    wheelWidth: 0.22,
    nose: [0, -1.5, -3.0],
    noseTop: [0, -0.5, -3.0],
    noseRadius: 0.25,
  },
  windows: {
    windshield: { z: -1.55, y: 0.62, w: 1.36, h: 0.6, tilt: -0.75 },
    side: [
      { z: -0.7, y: 0.58, length: 0.8, h: 0.44, w: 1.52 },
      { z: 0.3, y: 0.58, length: 0.7, h: 0.4, w: 1.5 },
      { z: 1.2, y: 0.58, length: 0.7, h: 0.4, w: 1.49 },
    ],
  },
  registrationZ: 4.0,
  registrationY: 0.34,
  registrationHalfWidth: 0.44,
  eye: [0, 0.72, -0.95],
  panelZ: -1.6,
};
