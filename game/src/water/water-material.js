// The water shader: colour by depth from pale shallows to deep, moving wave lines, sun sparkle,
// and animated foam along every shore.

import * as THREE from '../../vendor/three.module.min.js';
import { GLSL_NOISE, GLSL_HAZE, displayColor, hazeUniforms } from '../terrain/shader-chunks.js';
import { CORE_HALF } from '../terrain/terrain-grid.js';
import { DEPTH_RANGE } from './depth-texture.js';

const FRAGMENT = /* glsl */ `
uniform sampler2D uDepth;
uniform float uCore;
uniform float uTime;
uniform float uDepthRange;
uniform vec3 uShallow;
uniform vec3 uMid;
uniform vec3 uDeep;
uniform vec3 uFoam;
uniform vec2 uFlow;
uniform float uWaveScale;

${GLSL_NOISE}
${GLSL_HAZE}

vec3 riverColor(vec3 vWorld, vec3 reflection, vec3 highlights, vec3 rippleNormal) {
  vec2 uv = clamp((vWorld.xz + uCore) / (2.0 * uCore), 0.0, 1.0);
  float depth = texture2D(uDepth, uv).r * uDepthRange;
  vec2 p = vWorld.xz + rippleNormal.xz * 3.6;
  p += 9.0 * vec2(sin(p.y * 0.054 + p.x * 0.016), cos(p.x * 0.044 - p.y * 0.023));
  vec2 drift = uFlow * uTime;
  float dist = distance(vWorld, cameraPosition);
  float near = 1.0 - smoothstep(500.0, 2600.0, dist);

  // Depth ramp with a little noise so reef patches read as mottled shallows.
  float d = depth + (fbm2(p * 0.012) - 0.5) * 3.0;
  vec3 color = mix(uShallow, uMid, smoothstep(0.5, 9.0, d));
  color = mix(color, uDeep, smoothstep(8.0, 34.0, d));

  // Wave lines: stretched noise bands that slide with the flow.
  float swell = vnoise(vec2(p.x * 0.006 + p.y * 0.002, p.y * 0.03) * uWaveScale + drift * 0.02);
  float ripple = vnoise(p * 0.11 * uWaveScale + drift * 0.11);
  float lines = smoothstep(0.52, 0.6, swell) * 0.5 + smoothstep(0.62, 0.75, ripple) * 0.5 * near;
  color += vec3(0.045, 0.065, 0.065) * lines;
  color -= vec3(0.03, 0.03, 0.02) * (1.0 - smoothstep(0.3, 0.5, swell));

  vec3 view = normalize(cameraPosition - vWorld);
  float graze = pow(1.0 - clamp(view.y, 0.0, 1.0), 3.0);

  // Foam: a breathing band at the waterline and broken streaks just outside it.
  float pulse = 0.5 + 0.5 * sin(uTime * 1.3 + vnoise(p * 0.02) * 6.283);
  float shore = 1.0 - smoothstep(0.0, 1.4 + pulse * 1.2, depth);
  float streak = smoothstep(0.56, 0.76, fbm2(vec2(p.x + 0.45 * p.y, p.y - 0.45 * p.x) * 0.08 + drift * 0.08)) * (1.0 - smoothstep(1.0, 6.5, depth));
  float foam = clamp(shore + streak * 0.70, 0.0, 1.0);
  color = mix(color, uFoam, foam);

  vec3 water = sRGBTransferEOTF(vec4(applyHaze(color, dist), 1.)).rgb;
  float weight = (0.13 + graze * 0.33) * (1.0 - 0.87 * foam);
  return mix(water, min(reflection, vec3(1.65)), weight) + highlights * near * 0.74;

}
`;

export function shadeWater(material, region, depthTexture) {
  const water = region.water;
  const uniforms = Object.assign(
    {
      uDepth: { value: depthTexture },
      uCore: { value: CORE_HALF },
      uTime: material.uniforms.time,
      uDepthRange: { value: DEPTH_RANGE },
      uShallow: { value: displayColor(water.shallow) },
      uMid: { value: displayColor(water.mid) },
      uDeep: { value: displayColor(water.deep) },
      uFoam: { value: displayColor(water.foam) },
      uFlow: { value: new THREE.Vector2(water.flow[0], water.flow[1]) },
      uWaveScale: { value: water.waveScale },
    },
    hazeUniforms(region.sky),
  );
  Object.assign(material.uniforms, uniforms);
  material.uniforms.size.value = 3.8 * water.waveScale;
  material.fragmentShader = FRAGMENT + material.fragmentShader.replace(
    'vec3 outgoingLight = albedo;',
    'vec3 outgoingLight = riverColor(worldPosition.xyz, albedo, specularLight, surfaceNormal);');
}
