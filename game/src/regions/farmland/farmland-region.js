// Marrow Downs: the farmland stage. A patchwork of fields in seven crop colours with hedgerows,
// farmsteads, a slow river with water meadows, wind turbines on the chalk ridge and a grass
// strip at Coldharbour Farm.

import { farmHeight, farmRiverX, FARM_WATER, RIDGE } from './farmland-heights.js';
import { farmlandPaint } from './farmland-paint.js';
import { populateFarmland } from './farmland-scatter.js';

export const farmlandRegion = {
  id: 'farmland',
  name: 'MARROW DOWNS',
  blurb: 'Farmland: field patchwork in seven crops, hedgerows, a slow river and a grass strip',
  shortName: 'MARROW',
  tagline: 'Coldharbour Farm, the river meadows and the ridge turbines',
  seed: 9101,
  waterLevel: FARM_WATER,
  elevationOffset: 0,
  height: farmHeight,
  paint: farmlandPaint,
  populate: populateFarmland,
  band: ['#d9b233', '#7fb84e', '#a77b52'],
  sky: {
    zenith: 0x2a86e8,
    horizon: 0xcfeaff,
    haze: 0xe4f2ff,
    hazeNear: 1200,
    hazeFar: 10500,
    sunColor: 0xfff0d4,
    sunStrength: 1.08,
    sunDirection: [-0.72, 0.55, -0.68],
    ambient: 0xd8ebff,
    ambientStrength: 0.66,
    groundBounce: 0xb8c890,
    cloudCount: 40,
    cloudBase: 1000,
  },
  look: {
    strata: [0xe8e2d0, 0xd8d0bc, 0xc8bea8],
    strataAmount: 0.3,
    strataScale: 0.06,
    facet: 0.55,
    apron: [0.6, 0.72, 0.42],
  },
  water: {
    shallow: 0x9adfc8,
    mid: 0x3fa8b8,
    deep: 0x1f6f98,
    foam: 0xffffff,
    flow: [0.0, -1.5],
    waveScale: 0.6,
  },
  airstrips: [
    {
      id: 'coldharbour',
      name: 'COLDHARBOUR FARM',
      x: -300,
      z: 0,
      heading: 14,
      length: 620,
      width: 26,
      surface: 'grass',
      dressSide: 1,
    },
  ],
  landmarks: [
    { name: 'River Marrow', x: farmRiverX(0), z: 0 },
    { name: 'Ridge turbines', x: RIDGE.x, z: RIDGE.z },
  ],
  wallName: 'The downs rose faster than the climb.',
};
