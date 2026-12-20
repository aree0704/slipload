// Lays slalom gates along a straight line: each gate is pushed alternately left and right of the
// line and set a fixed height above the ground or sea beneath it.

export function slalomGates(world, x0, z0, headingDeg, count, spacing, offset, agl) {
  const rad = (headingDeg * Math.PI) / 180;
  const fx = Math.sin(rad);
  const fz = -Math.cos(rad);
  const gates = [];
  for (let i = 0; i < count; i++) {
    const along = spacing * (i + 1);
    const side = (i % 2 === 0 ? 1 : -1) * offset;
    const x = x0 + fx * along - fz * side;
    const z = z0 + fz * along + fx * side;
    const ground = Math.max(world.heightAt(x, z), world.waterLevel);
    gates.push({ x, y: ground + agl, z });
  }
  return gates;
}

// Where a sortie should begin so the first gate is straight ahead.
export function slalomStartPoint(x0, z0, headingDeg, back) {
  const rad = (headingDeg * Math.PI) / 180;
  return { x: x0 - Math.sin(rad) * back, z: z0 + Math.cos(rad) * back };
}
