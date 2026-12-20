// A fixed pool of point-sprite particles drawn in one call: soft round sprites that fade and
// grow over their life. Two pools exist: additive for flame and sparkle, blended for smoke,
// spray and dust.

import * as THREE from '../../vendor/three.module.min.js';

const VERTEX = /* glsl */ `
attribute vec4 aColor;
attribute float aSize;
uniform float uScale;
varying vec4 vColor;
void main() {
  vColor = aColor;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = min(aSize * uScale / max(-mv.z, 0.5), 420.0);
}
`;

const FRAGMENT = /* glsl */ `
varying vec4 vColor;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r = dot(p, p);
  if (r > 1.0) discard;
  float soft = 1.0 - r;
  gl_FragColor = vec4(vColor.rgb, vColor.a * soft * soft);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function createParticlePool(capacity, additive) {
  const positions = new Float32Array(capacity * 3);
  const colors = new Float32Array(capacity * 4);
  const sizes = new Float32Array(capacity);
  const vel = new Float32Array(capacity * 3);
  const life = new Float32Array(capacity);
  const maxLife = new Float32Array(capacity);
  const size0 = new Float32Array(capacity);
  const size1 = new Float32Array(capacity);
  const gravity = new Float32Array(capacity);
  const drag = new Float32Array(capacity);
  const rgba = new Float32Array(capacity * 4);
  let cursor = 0;
  let alive = 0;

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 4));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  const material = new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 600 } },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const points = new THREE.Points(geometry, material);
  points.name = additive ? 'particles-additive' : 'particles-blended';
  points.frustumCulled = false;
  points.renderOrder = additive ? 9 : 8;

  return {
    points,
    get alive() {
      return alive;
    },
    // p: { x, y, z, vx, vy, vz, life, size, endSize, r, g, b, a, gravity, drag }
    spawn(p) {
      const i = cursor;
      cursor = (cursor + 1) % capacity;
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
      vel[i * 3] = p.vx || 0;
      vel[i * 3 + 1] = p.vy || 0;
      vel[i * 3 + 2] = p.vz || 0;
      life[i] = p.life;
      maxLife[i] = p.life;
      size0[i] = p.size;
      size1[i] = p.endSize ?? p.size;
      gravity[i] = p.gravity || 0;
      drag[i] = p.drag || 0;
      rgba[i * 4] = p.r;
      rgba[i * 4 + 1] = p.g;
      rgba[i * 4 + 2] = p.b;
      rgba[i * 4 + 3] = p.a ?? 1;
    },
    setViewport(heightPx, fovDeg) {
      material.uniforms.uScale.value = heightPx / (2 * Math.tan((fovDeg * Math.PI) / 360));
    },
    update(dt) {
      alive = 0;
      for (let i = 0; i < capacity; i++) {
        if (life[i] <= 0) {
          sizes[i] = 0;
          continue;
        }
        life[i] -= dt;
        if (life[i] <= 0) {
          sizes[i] = 0;
          colors[i * 4 + 3] = 0;
          continue;
        }
        alive++;
        const k = 1 - drag[i] * dt;
        vel[i * 3] *= k;
        vel[i * 3 + 1] = vel[i * 3 + 1] * k - gravity[i] * dt;
        vel[i * 3 + 2] *= k;
        positions[i * 3] += vel[i * 3] * dt;
        positions[i * 3 + 1] += vel[i * 3 + 1] * dt;
        positions[i * 3 + 2] += vel[i * 3 + 2] * dt;
        const t = 1 - life[i] / maxLife[i];
        sizes[i] = size0[i] + (size1[i] - size0[i]) * t;
        const fade = t < 0.12 ? t / 0.12 : 1 - (t - 0.12) / 0.88;
        colors[i * 4] = rgba[i * 4];
        colors[i * 4 + 1] = rgba[i * 4 + 1];
        colors[i * 4 + 2] = rgba[i * 4 + 2];
        colors[i * 4 + 3] = rgba[i * 4 + 3] * fade;
      }
      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.aColor.needsUpdate = true;
      geometry.attributes.aSize.needsUpdate = true;
    },
    clear() {
      life.fill(0);
      sizes.fill(0);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
