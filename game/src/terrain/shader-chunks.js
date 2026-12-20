// GLSL snippets shared by the terrain, water and sky shaders: hash noise and distance haze.

import * as THREE from '../../vendor/three.module.min.js';

export const GLSL_NOISE = /* glsl */ `
float hash11(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm2(vec2 p) {
  return 0.6 * vnoise(p) + 0.3 * vnoise(p * 2.07 + 13.1) + 0.1 * vnoise(p * 4.3 + 71.7);
}
`;

export const GLSL_HAZE = /* glsl */ `
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
vec3 applyHaze(vec3 color, float dist) {
  float f = clamp((dist - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  return mix(color, uFogColor, f * (0.7 + 0.3 * f));
}
`;

// A colour given as 0xRRGGBB to a raw display-space vec3, for shaders that write display colours.
export function displayColor(hex) {
  return new THREE.Vector3(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);
}

export function hazeUniforms(sky) {
  return {
    uFogColor: { value: displayColor(sky.haze) },
    uFogNear: { value: sky.hazeNear },
    uFogFar: { value: sky.hazeFar },
  };
}
