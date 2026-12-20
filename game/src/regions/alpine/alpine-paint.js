// Hollin Valley ground colours: pale gravel at the lake shore, bright meadow on the floor, dark
// spruce green up the walls, grey scree and rock on the steep and high ground (the shader lays
// the snow above the snow line).

import { fbm, valueNoise } from '../../core/noise.js';
import { smoothstep } from '../../core/math-utils.js';
import { rgb, setColor, blendTo, shade, mixColors } from '../paint-tools.js';
import { ALPINE_WATER } from './alpine-heights.js';

const SEED = 7360;
const LAKEBED = rgb(0x9fb0a4);
const GRAVEL = rgb(0xd9d4c4);
const MEADOW = rgb(0x84c456);
const MEADOW_GOLD = rgb(0xb9d45a);
const MEADOW_DEEP = rgb(0x5aa845);
const FLOWERS = rgb(0xd8d070);
const FOREST = rgb(0x3d8a3e);
const FOREST_DARK = rgb(0x2c6f37);
const SCREE = rgb(0xa9a39a);
const ROCK = rgb(0x8d8a88);
const TMP = [0, 0, 0];

export function alpinePaint(x, z, h, flat, out) {
  const broad = fbm(x / 320, z / 320, 3, SEED);
  const fine = valueNoise(x / 29, z / 29, SEED + 1);
  const above = h - ALPINE_WATER;
  setColor(out, LAKEBED);
  blendTo(out, GRAVEL, smoothstep(-2.5, 0.5, above));
  blendTo(out, mixColors(MEADOW, MEADOW_GOLD, smoothstep(0.45, 0.75, broad), TMP), smoothstep(2, 6, above));
  // Meadow patches: mown strips, damp hollows and flower fields so the floor is never one green.
  const patch = fbm(x / 90, z / 90, 2, SEED + 3);
  blendTo(out, MEADOW_DEEP, smoothstep(0.5, 0.66, patch) * 0.85 * (1 - smoothstep(30, 80, above)));
  blendTo(out, FLOWERS, smoothstep(0.66, 0.78, fbm(x / 55, z / 55, 2, SEED + 4)) * 0.5 * (1 - smoothstep(20, 60, above)));
  const rows = 0.5 + 0.5 * Math.sin((x + z * 0.3) / 7);
  shade(out, 1 - 0.06 * rows * (1 - smoothstep(10, 40, above)) * smoothstep(0.4, 0.6, broad));
  blendTo(out, mixColors(FOREST, FOREST_DARK, smoothstep(0.35, 0.7, broad), TMP), smoothstep(40, 110, above) * (1 - smoothstep(560, 700, above)));
  blendTo(out, SCREE, smoothstep(580, 720, above));
  blendTo(out, ROCK, smoothstep(0.88, 0.68, flat));
  shade(out, 0.9 + 0.18 * fine);
}
