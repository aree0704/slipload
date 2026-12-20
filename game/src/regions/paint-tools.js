// Colour helpers for the region paint functions: blend toward a colour, shade, and hex to rgb.

export function rgb(hex) {
  return [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
}

export function setColor(out, c) {
  out[0] = c[0];
  out[1] = c[1];
  out[2] = c[2];
}

// Blends `out` toward colour `c` by t in 0..1.
export function blendTo(out, c, t) {
  if (t <= 0) return;
  const k = t > 1 ? 1 : t;
  out[0] += (c[0] - out[0]) * k;
  out[1] += (c[1] - out[1]) * k;
  out[2] += (c[2] - out[2]) * k;
}

export function shade(out, factor) {
  out[0] *= factor;
  out[1] *= factor;
  out[2] *= factor;
}

export function mixColors(a, b, t, out) {
  out[0] = a[0] + (b[0] - a[0]) * t;
  out[1] = a[1] + (b[1] - a[1]) * t;
  out[2] = a[2] + (b[2] - a[2]) * t;
  return out;
}

export function cssOf(c) {
  return `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`;
}
