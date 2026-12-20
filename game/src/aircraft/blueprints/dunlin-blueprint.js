// Shape of the PP-1 Dunlin: strut-braced high wing, tailwheel gear with fat tyres, one engine.

export const dunlinBlueprint = {
  fuselage: [
    { z: -2.75, w: 0.8, h: 0.85, y: -0.05 },
    { z: -2.35, w: 1.14, h: 1.16, y: -0.02 },
    { z: -1.35, w: 1.24, h: 1.28, y: 0 },
    { z: -0.75, w: 1.3, h: 1.62, y: 0.14 },
    { z: 0.95, w: 1.26, h: 1.6, y: 0.14 },
    { z: 2.3, w: 0.86, h: 1.0, y: 0.18 },
    { z: 5.0, w: 0.16, h: 0.34, y: 0.3 },
  ],
  cowlRing: { z: -2.5, w: 1.16, h: 1.18, length: 0.34 },
  stripe: { from: -2.2, to: 4.4, y: -0.19, height: 0.16 },
  wing: { y: 1.05, z: -0.95, rootX: 0.0, halfSpan: 5.5, rootChord: 1.75, tipChord: 1.3, thickness: 0.24, dihedralDeg: 1.5, sweep: 0.05, tipAccent: 0.8 },
  struts: [
    { from: [0.6, -0.52, -0.5], to: [2.7, 1.02, -0.45] },
    { from: [0.6, -0.52, 0.25], to: [2.7, 1.02, 0.25] },
  ],
  stabiliser: { y: 0.36, z: 3.75, halfSpan: 1.95, rootChord: 1.15, tipChord: 0.75 },
  fin: { y: 0.4, z: 3.55, height: 1.75, rootChord: 1.45, tipChord: 0.75 },
  props: [{ x: 0, y: -0.05, z: -2.78, radius: 1.28 }],
  nacelles: [],
  gear: {
    type: 'tailwheel',
    legTop: [0.5, -0.55, -0.75],
    wheel: [1.3, -1.11, -0.8],
    wheelRadius: 0.44,
    wheelWidth: 0.3,
    tail: [0, 0.24, 4.6],
    tailRadius: 0.16,
  },
  crew: true,
  racingStripes: true,
  windows: {
    windshield: { z: -0.95, y: 0.5, w: 1.2, h: 0.62, tilt: -0.6 },
    side: [
      { z: -0.25, y: 0.46, length: 0.95, h: 0.5, w: 1.33 },
      { z: 0.75, y: 0.46, length: 0.75, h: 0.46, w: 1.29 },
    ],
  },
  registrationZ: 2.29,
  registrationY: 0.12,
  registrationHalfWidth: 0.4,
  eye: [0, 0.62, -0.42],
  panelZ: -0.98,
};
