// Static props cast soft shadows once at region build time. Store visibility in
// the unused albedo alpha channel so sampling it costs no additional texture fetch.
import { CORE_HALF } from './terrain-grid.js';

const HEIGHT = { pine: 11, spruce: 14, broadleaf: 8, palm: 9, cottonwood: 9, hedge: 3,
  cabin: 6, barn: 8, townHouse: 9, hangar: 8, alpineHut: 6, silo: 13, spire: 30, boulder: 2 };

export function castShadows(albedo, builder, sky) {
  const { size, data } = albedo;
  const [sx, sy, sz] = sky.sunDirection;
  const pixels = size / (CORE_HALF * 2);
  builder.forEachPlacement((kind, item) => {
    if (!HEIGHT[kind]) return;
    const height = HEIGHT[kind] * item.scale * item.stretch * pixels;
    const length = height / Math.max(0.21, sy);
    const steps = Math.ceil(length * 1.4);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const x = (item.x + CORE_HALF) * pixels - sx * t * length - 0.5;
      const y = (item.z + CORE_HALF) * pixels - sz * t * length - 0.5;
      const radius = 0.85 + height * (0.45 - 0.26 * t);
      for (let j = Math.max(0, Math.ceil(y - radius)); j <= Math.min(size - 1, y + radius); j++) {
        for (let i = Math.max(0, Math.ceil(x - radius)); i <= Math.min(size - 1, x + radius); i++) {
          const d = ((i - x) ** 2 + (j - y) ** 2) / (radius * radius);
          const a = (j * size + i) * 4 + 3;
          data[a] = Math.min(data[a], 255 - (1 - d) * (126 - 57 * t));
        }
      }
    }
  });
}
