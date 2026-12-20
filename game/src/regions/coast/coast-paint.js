// Corallin Coast ground colours: pale sand at the waterline, wet sand under the shallows,
// bright tropical grass on the plain, darker jungle on the hills, grey-brown on the cliffs.

import { fbm, valueNoise } from '../../core/noise.js';
import { smoothstep } from '../../core/math-utils.js';
import { rgb, setColor, blendTo, shade, mixColors } from '../paint-tools.js';

const SEED = 4470;
const SEABED = rgb(0xad9162);
const SAND = rgb(0xf4d894);
const DUNE = rgb(0xdbb26d);
const GRASS = rgb(0x68b749);
const GRASS_DRY = rgb(0xb4c25a);
const JUNGLE = rgb(0x3f8f3a);
const JUNGLE_DARK = rgb(0x2f7834);
const CLIFF = rgb(0x9c8670);
const TMP = [0, 0, 0];

export function coastPaint(x, z, h, flat, out) {
  const broad = fbm(x / 300, z / 300, 3, SEED);
  const fine = valueNoise(x / 31, z / 31, SEED + 1);
  setColor(out, SEABED);
  blendTo(out, SAND, smoothstep(-0.8, 2.2, h + 1.4 * (fine - 0.5)));
  blendTo(out, DUNE, smoothstep(2.3, 4.9, h + 5 * (broad - 0.5)) * 0.9);
  blendTo(out, mixColors(GRASS, GRASS_DRY, smoothstep(0.4, 0.7, broad), TMP), smoothstep(3.6, 7, h));
  blendTo(out, mixColors(JUNGLE, JUNGLE_DARK, smoothstep(0.35, 0.7, broad), TMP), smoothstep(22, 60, h));
  blendTo(out, CLIFF, smoothstep(0.9, 0.72, flat));
  shade(out, 0.81 + 0.18 * fine + 0.17 * broad);
}
