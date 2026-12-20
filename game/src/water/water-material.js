// The water shader: colour by depth from pale shallows to deep, moving wave lines, sun sparkle,
// and animated foam along every shore.

import * as THREE from '../../vendor/three.module.min.js';
import { GLSL_NOISE, GLSL_HAZE, displayColor, hazeUniforms } from '../terrain/shader-chunks.js';
import { CORE_HALF } from '../terrain/terrain-grid.js';
import { DEPTH_RANGE } from './depth-texture.js';

const VERTEX = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const FRAGMENT = /* glsl */ `
uniform sampler2D uDepth;
uniform float uCore;
uniform float uTime;
uniform float uDepthRange;
uniform vec3 uShallow;
uniform vec3 uMid;
uniform vec3 uDeep;
uniform vec3 uFoam;
uniform vec3 uSky;
uniform vec3 uSunDir;
uniform vec2 uFlow;
uniform float uWaveScale;
varying vec3 vWorld;
${GLSL_NOISE}
${GLSL_HAZE}

void main() {
  vec2 uv = clamp((vWorld.xz + uCore) / (2.0 * uCore), 0.0, 1.0);
  float depth = texture2D(uDepth, uv).r * uDepthRange;
  vec2 p = vWorld.xz;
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
  color += vec3(0.08, 0.1, 0.1) * lines;
  color -= vec3(0.03, 0.03, 0.02) * smoothstep(0.5, 0.3, swell);

  // Sparkle toward the sun.
  vec3 view = normalize(cameraPosition - vWorld);
  vec3 sunFlat = normalize(vec3(uSunDir.x, 0.0, uSunDir.z));
  float toward = max(dot(-view, -sunFlat), 0.0);
  float glint = step(0.93, vnoise(p * 0.45 + drift * 0.5)) * near;
  color += vec3(1.0, 0.97, 0.85) * glint * (0.25 + 0.75 * pow(toward, 4.0));

  // Sky sheen at grazing angles.
  float graze = pow(1.0 - max(view.y, 0.0), 3.0);
  color = mix(color, uSky, graze * 0.45);

  // Foam: a breathing band at the waterline and broken streaks just outside it.
  float pulse = 0.5 + 0.5 * sin(uTime * 1.3 + vnoise(p * 0.02) * 6.283);
  float shore = 1.0 - smoothstep(0.0, 1.4 + pulse * 1.2, depth);
  float streak = smoothstep(0.55, 0.8, vnoise(p * 0.09 + drift * 0.08)) * (1.0 - smoothstep(1.0, 6.5, depth));
  float foam = clamp(shore + streak * 0.85, 0.0, 1.0);
  color = mix(color, uFoam, foam);

  gl_FragColor = vec4(applyHaze(color, dist), 1.0);
}
`;

export function createWaterMaterial(region, depthTexture) {
  const water = region.water;
  const uniforms = Object.assign(
    {
      uDepth: { value: depthTexture },
      uCore: { value: CORE_HALF },
      uTime: { value: 0 },
      uDepthRange: { value: DEPTH_RANGE },
      uShallow: { value: displayColor(water.shallow) },
      uMid: { value: displayColor(water.mid) },
      uDeep: { value: displayColor(water.deep) },
      uFoam: { value: displayColor(water.foam) },
      uSky: { value: displayColor(region.sky.horizon) },
      uSunDir: { value: new THREE.Vector3().fromArray(region.sky.sunDirection).normalize() },
      uFlow: { value: new THREE.Vector2(water.flow[0], water.flow[1]) },
      uWaveScale: { value: water.waveScale },
    },
    hazeUniforms(region.sky),
  );
  return new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT });
}
