// Emberfall Canyon ground colours: pale sandbars, green river banks, orange benches with sage,
// tan plateau, red rock on every steep face.

import { fbm, valueNoise } from '../../core/noise.js';
import { smoothstep } from '../../core/math-utils.js';
import { rgb, setColor, blendTo, shade, mixColors } from '../paint-tools.js';

const SEED = 7370;
const SAND = rgb(0xe9d29c);
const RIVERBED = rgb(0x9bb59a);
const RIPARIAN = rgb(0x69a645);
const DRY_GRASS = rgb(0xe1ba5e);
const BENCH_SOIL = rgb(0xd9824c);
const SAGE = rgb(0xa3a866);
const PLATEAU = rgb(0xe19a5e);
const PLATEAU_PALE = rgb(0xedc38a);
const RED_ROCK = rgb(0xc45a34);
const TMP = [0, 0, 0];

export function canyonPaint(x, z, h, flat, out) {
  const broad = fbm(x / 260, z / 260, 3, SEED);
  const fine = valueNoise(x / 37, z / 37, SEED + 1);
  setColor(out, SAND);
  if (h < 0) blendTo(out, RIVERBED, smoothstep(0, -5, h));
  blendTo(out, mixColors(RIPARIAN, DRY_GRASS, smoothstep(0.31, 0.62, broad + 0.32 * (fine - 0.5)), TMP), smoothstep(2.6, 6.5, h));
  blendTo(out, mixColors(BENCH_SOIL, SAGE, smoothstep(0.48, 0.7, broad) * 0.7, TMP), smoothstep(16, 44, h));
  blendTo(out, mixColors(PLATEAU, PLATEAU_PALE, smoothstep(0.3, 0.75, broad), TMP), smoothstep(225, 285, h));
  blendTo(out, SAGE, smoothstep(0.62, 0.8, fbm(x / 120, z / 120, 2, SEED + 5)) * 0.45 * smoothstep(225, 285, h));
  blendTo(out, RED_ROCK, smoothstep(0.94, 0.8, flat));
  shade(out, 0.87 + 0.25 * fine);
}
