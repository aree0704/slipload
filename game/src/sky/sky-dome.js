// The sky: a gradient dome from zenith blue to the haze colour at the horizon, with a sun disc and glow.

import * as THREE from '../../vendor/three.module.min.js';
import { displayColor } from '../terrain/shader-chunks.js';

const VERTEX = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 world = modelMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
  gl_Position.z = gl_Position.w;
}
`;

const FRAGMENT = /* glsl */ `
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uHaze;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
varying vec3 vDir;
void main() {
  vec3 dir = normalize(vDir);
  float up = clamp(dir.y, -0.2, 1.0);
  vec3 color = mix(uHorizon, uZenith, pow(smoothstep(0.0, 0.75, up), 0.7));
  color = mix(uHaze, color, smoothstep(-0.02, 0.12, up));
  float sun = max(dot(dir, uSunDir), 0.0);
  color += uSunColor * (0.35 * pow(sun, 8.0) + 0.6 * pow(sun, 90.0));
  color = mix(color, vec3(1.0, 0.99, 0.94), smoothstep(0.9993, 0.9997, sun));
  gl_FragColor = vec4(color, 1.0);
}
`;

export function createSkyDome(sky) {
  const geometry = new THREE.SphereGeometry(9000, 24, 12);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uZenith: { value: displayColor(sky.zenith) },
      uHorizon: { value: displayColor(sky.horizon) },
      uHaze: { value: displayColor(sky.haze) },
      uSunDir: { value: new THREE.Vector3().fromArray(sky.sunDirection).normalize() },
      uSunColor: { value: displayColor(sky.sunColor) },
    },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'sky-dome';
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return {
    mesh,
    // The dome rides with the camera so it never comes closer.
    follow(camera) {
      mesh.position.copy(camera.position);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
