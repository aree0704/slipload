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
const MEADOW = rgb(0x669f47);
const MEADOW_GOLD = rgb(0xb4c952);
const MEADOW_DEEP = rgb(0x307f46);
const FLOWERS = rgb(0xffcc49);
const FOREST = rgb(0x2f753e);
const FOREST_DARK = rgb(0x1e5340);
const SCREE = rgb(0xa39381);
const ROCK = rgb(0x737487);
const TMP = [0, 0, 0];

export function alpinePaint(x, z, h, flat, out) {
  const broad = fbm(x / 320, z / 320, 3, SEED);
  const fine = valueNoise(x / 29, z / 29, SEED + 1);
  const above = h - ALPINE_WATER;
  setColor(out, LAKEBED);
  blendTo(out, GRAVEL, smoothstep(-2.5, 0.5, above));
  blendTo(out, mixColors(MEADOW, MEADOW_GOLD, smoothstep(0.38, 0.74, broad + 0.13 * (fine - 0.5)), TMP), smoothstep(2, 6, above));
  // Meadow patches: mown strips, damp hollows and flower fields so the floor is never one green.
  const patch = fbm(x / 90, z / 90, 2, SEED + 3);
  blendTo(out, MEADOW_DEEP, smoothstep(0.36, 0.64, patch + 0.18 * (fine - 0.5)) * 0.96 * (1 - smoothstep(30, 80, above)));
  blendTo(out, FLOWERS, smoothstep(0.62, 0.81, fbm(x / 39, z / 34, 2, SEED + 4)) * 0.73 * (1 - smoothstep(20, 60, above)));
  const rows = 0.5 + 0.5 * Math.sin((x + z * 0.3) / 7);
  shade(out, 1 - 0.115 * rows * (1 - smoothstep(10, 40, above)) * smoothstep(0.4, 0.6, broad));
  blendTo(out, mixColors(FOREST, FOREST_DARK, smoothstep(0.35, 0.7, broad), TMP), smoothstep(40, 110, above) * (1 - smoothstep(560, 700, above)));
  blendTo(out, SCREE, smoothstep(510, 740, above + 210 * (patch - 0.5)));
  blendTo(out, ROCK, smoothstep(0.925, 0.65, flat + (fine - 0.5) * 0.17));
  shade(out, 0.84 + 0.25 * fine);
}
