// Marrow Downs ground colours: every field its crop colour with darker rows, a grass margin at
// the field edges, water meadow green along the river, chalk on the steep ridge faces.

import { valueNoise } from '../../core/noise.js';
import { smoothstep } from '../../core/math-utils.js';
import { rgb, setColor, blendTo, shade } from '../paint-tools.js';
import { fieldAt, CROPS } from './farm-fields.js';
import { FARM_WATER, farmRiverX } from './farmland-heights.js';

const SEED = 9160;
const RIVERBED = rgb(0x8fa07e);
const MARGIN = rgb(0x6fb24e);
const MEADOW = rgb(0x8acb5e);
const CHALK = rgb(0xe8e2d0);
const CROP_RGB = CROPS.map((c) => ({ color: rgb(c.color), rows: rgb(c.rows) }));

export function farmlandPaint(x, z, h, flat, out) {
  const fine = valueNoise(x / 23, z / 23, SEED);
  const moisture = valueNoise(x / 176, z / 145, SEED + 8) + 0.2 * (fine - 0.5) - 0.24 * smoothstep(8, 130, h - FARM_WATER);
  const field = fieldAt(x, z);
  const crop = CROP_RGB[CROPS.indexOf(field.crop)];
  setColor(out, crop.color);
  blendTo(out, crop.rows, field.rowPhase * (0.74 + 0.26 * fine));
  blendTo(out, MARGIN, smoothstep(9, 4, field.edge));
  // Water meadows along the river and the bed itself.
  const rd = Math.abs(x - farmRiverX(z));
  blendTo(out, MEADOW, 1 - smoothstep(90, 200, rd));
  blendTo(out, RIVERBED, smoothstep(FARM_WATER + 1, FARM_WATER - 1.5, h));
  blendTo(out, CHALK, smoothstep(0.9, 0.75, flat));
  shade(out, 1.01 + 0.14 * fine - 0.25 * moisture);
}
