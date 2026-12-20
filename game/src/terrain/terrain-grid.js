// The height grid of a region: a uniform 30 m core for play and a stretched skirt out to the haze,
// with bilinear height lookup that matches the rendered mesh.

export const CORE_CELLS = 280;
export const CORE_SPACING = 30;
export const CORE_HALF = (CORE_CELLS * CORE_SPACING) / 2;
export const SKIRT_CELLS = 14;
const SKIRT_GROWTH = 1.33;
export const GRID_CELLS = CORE_CELLS + SKIRT_CELLS * 2;
export const GRID_POINTS = GRID_CELLS + 1;

// Coordinates of each grid line along one axis.
export function buildAxis() {
  const axis = new Float32Array(GRID_POINTS);
  for (let i = 0; i <= CORE_CELLS; i++) axis[SKIRT_CELLS + i] = -CORE_HALF + i * CORE_SPACING;
  let step = CORE_SPACING;
  for (let k = 1; k <= SKIRT_CELLS; k++) {
    step *= SKIRT_GROWTH;
    axis[SKIRT_CELLS - k] = axis[SKIRT_CELLS - k + 1] - step;
    axis[SKIRT_CELLS + CORE_CELLS + k] = axis[SKIRT_CELLS + CORE_CELLS + k - 1] + step;
  }
  return axis;
}

function cellOf(axis, v) {
  if (v >= -CORE_HALF && v < CORE_HALF) return SKIRT_CELLS + Math.floor((v + CORE_HALF) / CORE_SPACING);
  if (v <= axis[0]) return 0;
  if (v >= axis[GRID_CELLS]) return GRID_CELLS - 1;
  let lo = v < 0 ? 0 : SKIRT_CELLS + CORE_CELLS;
  let hi = v < 0 ? SKIRT_CELLS : GRID_CELLS;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (axis[mid] <= v) lo = mid;
    else hi = mid;
  }
  return lo;
}

// Samples the region's height function on the grid and returns the grid with its lookups.
export function createTerrainGrid(heightFn) {
  const axis = buildAxis();
  const heights = new Float32Array(GRID_POINTS * GRID_POINTS);
  for (let j = 0; j < GRID_POINTS; j++) {
    const z = axis[j];
    for (let i = 0; i < GRID_POINTS; i++) heights[j * GRID_POINTS + i] = heightFn(axis[i], z);
  }
  function heightAt(x, z) {
    const i = cellOf(axis, x);
    const j = cellOf(axis, z);
    const x0 = axis[i];
    const z0 = axis[j];
    let tx = (x - x0) / (axis[i + 1] - x0);
    let tz = (z - z0) / (axis[j + 1] - z0);
    tx = tx < 0 ? 0 : tx > 1 ? 1 : tx;
    tz = tz < 0 ? 0 : tz > 1 ? 1 : tz;
    const k = j * GRID_POINTS + i;
    const a = heights[k];
    const b = heights[k + 1];
    const c = heights[k + GRID_POINTS];
    const d = heights[k + GRID_POINTS + 1];
    return a + (b - a) * tx + (c - a) * tz + (a - b - c + d) * tx * tz;
  }
  // Upward component of the surface normal: 1 on flat ground, toward 0 on cliffs.
  function flatnessAt(x, z) {
    const e = 12;
    const hx = heightAt(x + e, z) - heightAt(x - e, z);
    const hz = heightAt(x, z + e) - heightAt(x, z - e);
    return (2 * e) / Math.sqrt(hx * hx + hz * hz + 4 * e * e);
  }
  return { axis, heights, heightAt, flatnessAt, points: GRID_POINTS, cells: GRID_CELLS };
}
