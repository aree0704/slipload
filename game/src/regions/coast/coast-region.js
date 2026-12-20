// Corallin Coast: the tropical sea coast. Reef shallows, a harbour town, the Bellwick lighthouse,
// sea stacks and a coastal airstrip.

import { coastHeight, coastShoreX, HEADLAND, HARBOUR } from './coast-heights.js';
import { coastPaint } from './coast-paint.js';
import { populateCoast } from './coast-scatter.js';

const STRIP_Z = -300;

export const coastRegion = {
  id: 'coast',
  name: 'CORALLIN COAST',
  blurb: 'Reef coast: camps on the sand, Bellwick light on the headland, a sea breeze that carries every chute',
  shortName: 'CORALLIN',
  tagline: 'Reef shallows, Port Amarel and the Bellwick light',
  seed: 4411,
  waterLevel: 0,
  elevationOffset: 0,
  height: coastHeight,
  paint: coastPaint,
  populate: populateCoast,
  band: ['#2fc6d8', '#f4e6bc', '#7cc24a'],
  sky: {
    zenith: 0x1f86ea,
    horizon: 0xc4ecff,
    haze: 0xdff3ff,
    hazeNear: 1000,
    hazeFar: 10500,
    sunColor: 0xfff6e0,
    sunStrength: 1.05,
    sunDirection: [0.93, 0.46, -0.34],
    ambient: 0xd4ecff,
    ambientStrength: 0.66,
    groundBounce: 0xa7dcf9,
    cloudCount: 36,
    cloudBase: 900,
  },
  look: {
    strata: [0x9c8670, 0xb39d84, 0x857261],
    strataAmount: 0.55,
    strataScale: 0.08,
    facet: 0.65,
    apron: [0.82, 0.78, 0.6],
  },
  water: {
    shallow: 0x7ff0e0,
    mid: 0x20bcd8,
    deep: 0x0b63b8,
    foam: 0xffffff,
    flow: [-4.0, 1.5],
    waveScale: 1.0,
  },
  airstrips: [
    {
      id: 'amarel',
      name: 'PORT AMAREL STRIP',
      x: coastShoreX(STRIP_Z) - 300,
      z: STRIP_Z,
      heading: 352,
      length: 760,
      width: 28,
      surface: 'asphalt',
      dressSide: -1,
    },
    {
      id: 'amarel-water',
      name: 'AMAREL SEA LANE',
      x: HARBOUR.x + 420,
      z: HARBOUR.z - 200,
      heading: 10,
      length: 900,
      width: 60,
      surface: 'water',
      water: true,
    },
  ],
  landmarks: [
    { name: 'Bellwick Light', x: HEADLAND.x + 560, z: HEADLAND.z },
    { name: 'Port Amarel', x: HARBOUR.x - 330, z: HARBOUR.z },
  ],
  wallName: 'The hillside rose faster than the climb.',
};
