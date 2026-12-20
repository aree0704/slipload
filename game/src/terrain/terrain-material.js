// The terrain shader: baked ground colour, faceted sun light, rock strata on steep faces,
// fine grain up close and haze toward the horizon.

import * as THREE from '../../vendor/three.module.min.js';
import { GLSL_NOISE, GLSL_HAZE, displayColor, hazeUniforms } from './shader-chunks.js';
import { CORE_HALF } from './terrain-grid.js';

const VERTEX = /* glsl */ `
attribute vec3 aTint;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec3 vTint;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormal = normal;
  vTint = aTint;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const FRAGMENT = /* glsl */ `
uniform sampler2D uAlbedo;
uniform float uCore;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uAmbient;
uniform vec3 uStrataA;
uniform vec3 uStrataB;
uniform vec3 uStrataC;
uniform float uStrata;
uniform float uStrataScale;
uniform float uFacet;
uniform float uSnowLine;
uniform float uDaylight;
uniform float uAlpine;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec3 vTint;
${GLSL_NOISE}
${GLSL_HAZE}

vec3 strataColor(float y, vec2 xz) {
  float band = y * uStrataScale + fbm2(xz * 0.0035) * 2.5;
  float id = floor(band);
  float f = fract(band);
  vec3 c = mix(uStrataA, uStrataB, hash11(id));
  c = mix(c, uStrataC, step(0.72, hash11(id + 19.0)));
  float seam = smoothstep(0.0, 0.12, f) * (1.0 - smoothstep(0.9, 1.0, f));
  return c * (0.8 + 0.2 * seam);
}

void main() {
  vec2 uv = (vWorld.xz + uCore) / (2.0 * uCore);
  float edge = max(abs(vWorld.x), abs(vWorld.z));
  float inside = 1.0 - smoothstep(uCore * 0.97, uCore, edge);
  vec4 ground = texture2D(uAlbedo, uv);
  vec3 base = mix(vTint, ground.rgb, inside);

  vec3 facet = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  vec3 n = normalize(mix(normalize(vNormal), facet, uFacet));
  float steep = 1.0 - n.y;
  float rock = uStrata * smoothstep(0.16, 0.4, steep);
  base = mix(base, strataColor(vWorld.y, vWorld.xz), rock);

  float snow = smoothstep(uSnowLine - 40.0, uSnowLine + 60.0, vWorld.y + 90.0 * (fbm2(vWorld.xz * 0.004) - 0.5));
  snow *= 1.0 - 0.8 * smoothstep(0.3, 0.62, steep);
  base = mix(base, vec3(0.96, 0.98, 1.0), snow);

  float dist = distance(vWorld, cameraPosition);
  float grain = fbm2(vWorld.xz * 0.21);
  float coarse = vnoise(vWorld.xz * 0.02);
  base *= mix(1.0, 0.86 + 0.28 * grain, 1.0 - smoothstep(200.0, 1500.0, dist));
  base *= 0.93 + 0.14 * coarse;

  // Tiny flower clusters on low grass and broken talus at the base of rock faces.
  if (uAlpine > 0.5) {
    float grass = smoothstep(0.035, 0.18, base.g - base.r) * (1.0 - smoothstep(160., 620., dist));
    float heads = smoothstep(0.64, 0.83, grain) * smoothstep(0.45, 0.68, coarse);
    base = mix(base, vec3(1., 0.81, 0.34), grass * heads);
    float scree = smoothstep(0.055, 0.27, steep) * (1. - smoothstep(0.28, 0.52, steep));
    base = mix(base, vec3(0.58, 0.51, 0.47), scree * smoothstep(0.51, 0.76, coarse) * (1. - snow));
  }
  float diffuse = max(dot(n, uSunDir), 0.0);
  float wrap = max(dot(normalize(vNormal), uSunDir) * 0.5 + 0.5, 0.0);
  vec3 lit = base * (uAmbient + uSunColor * (0.75 * diffuse + 0.25 * wrap));
  lit *= 1.0 - 0.115 * uDaylight;
  lit *= mix(vec3(1.0), vec3(0.22, 0.34, 0.56), (1.0 - ground.a) * inside);
  gl_FragColor = sRGBTransferEOTF(vec4(applyHaze(lit, dist), 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function createTerrainMaterial(region, albedoTexture) {
  const look = region.look;
  const uniforms = Object.assign(
    {
      uAlbedo: { value: albedoTexture },
      uCore: { value: CORE_HALF },
      uSunDir: { value: new THREE.Vector3().fromArray(region.sky.sunDirection).normalize() },
      uSunColor: { value: displayColor(region.sky.sunColor).multiplyScalar(region.sky.sunStrength) },
      uAmbient: { value: displayColor(region.sky.ambient).multiplyScalar(region.sky.ambientStrength) },
      uStrataA: { value: displayColor(look.strata[0]) },
      uStrataB: { value: displayColor(look.strata[1]) },
      uStrataC: { value: displayColor(look.strata[2]) },
      uStrata: { value: look.strataAmount },
      uStrataScale: { value: look.strataScale },
      uFacet: { value: look.facet },
      uSnowLine: { value: look.snowLine ?? 99999 },
      uDaylight: { value: region.sky.sunDirection[1] > 0.2 ? 1 : 0 },
      uAlpine: { value: region.id === 'alpine' ? 1 : 0 },
    },
    hazeUniforms(region.sky),
  );
  return new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT });
}
