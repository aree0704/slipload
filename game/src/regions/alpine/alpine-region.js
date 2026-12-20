// Hollin Valley: the alpine stage. A meadow floor with the blue Hollin Lake and the village of
// Velden, spruce walls, snow on the ridges, a meadow strip by the lake and a short strip on a
// shelf of the west wall.

import { alpineHeight, alpineValleyX, alpineFloor, ALPINE_WATER, LAKE, SHELF } from './alpine-heights.js';
import { alpinePaint } from './alpine-paint.js';
import { populateAlpine } from './alpine-scatter.js';

const MEADOW_Z = -700;

export const alpineRegion = {
  id: 'alpine',
  name: 'HOLLIN VALLEY',
  blurb: 'Alpine valley: a meadow strip by the lake, a shelf strip on the wall, snow on every ridge',
  shortName: 'HOLLIN',
  tagline: 'Hollin Lake, Velden and the shelf strip',
  seed: 7303,
  waterLevel: ALPINE_WATER,
  elevationOffset: 0,
  height: alpineHeight,
  paint: alpinePaint,
  populate: populateAlpine,
  band: ['#2f7fd0', '#4fa84a', '#7d93ab'],
  sky: {
    zenith: 0x1a74e0,
    horizon: 0xbfe6ff,
    haze: 0xdaf0ff,
    hazeNear: 1400,
    hazeFar: 11500,
    sunColor: 0xfff4dc,
    sunStrength: 1.1,
    sunDirection: [0.82, 0.58, -0.45],
    ambient: 0xd0e6ff,
    ambientStrength: 0.69,
    groundBounce: 0x9cc890,
    cloudCount: 30,
    cloudBase: 1700,
  },
  look: {
    strata: [0x7b8293, 0xafa19d, 0x7c7976],
    strataAmount: 0.52,
    strataScale: 0.05,
    facet: 0.7,
    apron: [0.53, 0.65, 0.32],
    snowLine: ALPINE_WATER + 655,
  },
  water: {
    shallow: 0x8fe0e8,
    mid: 0x2aa6d8,
    deep: 0x0d5cb0,
    foam: 0xffffff,
    flow: [0.4, 0.2],
    waveScale: 0.7,
  },
  airstrips: [
    {
      id: 'velden',
      name: 'VELDEN MEADOW',
      x: alpineValleyX(MEADOW_Z) - 40,
      z: MEADOW_Z,
      heading: 358,
      length: 700,
      width: 26,
      surface: 'asphalt',
      dressSide: 1,
    },
    {
      id: 'hollin-shelf',
      name: 'HOLLIN SHELF',
      x: SHELF.x,
      z: SHELF.z,
      heading: 20,
      length: 460,
      width: 22,
      surface: 'grass',
      dressSide: -1,
    },
  ],
  landmarks: [
    { name: 'Hollin Lake', x: alpineValleyX(LAKE.z) + LAKE.x, z: LAKE.z },
    { name: 'Velden', x: alpineValleyX(LAKE.z - 450) - 360, z: LAKE.z - 450 },
    { name: 'Meadow floor', x: alpineValleyX(-1500), z: -1500, y: alpineFloor(-1500) },
  ],
  wallName: 'The valley wall rose faster than the climb.',
};
