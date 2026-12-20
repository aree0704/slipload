// Emberfall Canyon: the red-rock river canyon. Sky, water and rock palette, airstrips and landmarks.

import { canyonHeight, canyonRiverX, canyonRiverHeading } from './canyon-heights.js';
import { canyonPaint } from './canyon-paint.js';
import { populateCanyon } from './canyon-scatter.js';

const STRIP_Z = 1500;
const BAR_Z = -620;

export const canyonRegion = {
  id: 'canyon',
  name: 'EMBERFALL CANYON',
  blurb: 'Red-rock river canyon: tight bends, sandbars, walls that shade the river',
  shortName: 'EMBERFALL',
  tagline: 'Red-rock walls over the turquoise Tessaly River',
  seed: 7301,
  waterLevel: 0,
  elevationOffset: 0,
  height: canyonHeight,
  paint: canyonPaint,
  populate: populateCanyon,
  band: ['#c45a34', '#e19a5e', '#2fb7b0'],
  sky: {
    zenith: 0x2a7fe0,
    horizon: 0xbfe2f7,
    haze: 0xffc996,
    hazeNear: 250,
    hazeFar: 4800,
    sunColor: 0xffb75d,
    sunStrength: 1.28,
    sunDirection: [-0.40, 0.105, -0.916],
    ambient: 0xffe3e3,
    ambientStrength: 0.81,
    groundBounce: 0xb07048,
    cloudCount: 30,
    cloudBase: 1100,
  },
  look: {
    strata: [0xc9552f, 0xe39a5c, 0xf0c88c],
    strataAmount: 1.0,
    strataScale: 0.055,
    facet: 0.75,
    apron: [0.80, 0.62, 0.42],
  },
  water: {
    shallow: 0x8fe8d6,
    mid: 0x2fbdb6,
    deep: 0x148c9c,
    foam: 0xf6fffa,
    flow: [0.0, -6.0],
    waveScale: 1.6,
  },
  airstrips: [
    {
      id: 'tessaly-bar',
      name: 'TESSALY BAR',
      x: canyonRiverX(BAR_Z) + 122,
      z: BAR_Z,
      heading: Math.round(canyonRiverHeading(BAR_Z)),
      length: 540,
      width: 24,
      surface: 'asphalt',
      dressSide: 1,
      lift: 2,
    },
    {
      id: 'emberfall',
      name: 'EMBERFALL STRIP',
      x: canyonRiverX(STRIP_Z) + 425,
      z: STRIP_Z,
      heading: Math.round(canyonRiverHeading(STRIP_Z)),
      length: 720,
      width: 26,
      surface: 'asphalt',
      dressSide: 1,
    },
    {
      id: 'rimrock',
      name: 'RIMROCK FIELD',
      x: -2700,
      z: -2300,
      heading: 40,
      length: 640,
      width: 30,
      surface: 'grass',
      dressSide: -1,
    },
  ],
  landmarks: [
    { name: 'Tessaly River', x: canyonRiverX(0), z: 0 },
    { name: 'Cinder Narrows', x: canyonRiverX(-1800), z: -1800 },
    { name: 'Rimrock Mesa', x: -2700, z: -2300 },
  ],
  wallName: 'The canyon wall was closer than the turn.',
};
