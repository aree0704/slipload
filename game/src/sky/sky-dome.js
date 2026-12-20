// The same sun vector drives scattering, surface glints, cast shadows and the key light.
import * as THREE from '../../vendor/three.module.min.js';
import { Sky } from '../../vendor/three-addons/objects/Sky.js';

export function createSkyDome(sky) {
  const mesh = new Sky();
  const material = mesh.material;
  const u = material.uniforms;
  const low = sky.sunDirection[1] < 0.2;
  u.sunPosition.value.fromArray(sky.sunDirection).normalize();
  u.turbidity.value = low ? 4.3 : 2.4;
  u.rayleigh.value = low ? 1.65 : 1.35;
  u.mieCoefficient.value = low ? 0.006 : 0.004;
  u.mieDirectionalG.value = 0.84;
  u.cloudCoverage.value = 0;
  u.showSunDisc.value = 0;
  u.horizonTint = { value: new THREE.Color(sky.haze) };
  // Fit the scattering model to the stylised palette. Enlarge the solar disc slightly
  // so that the silhouette remains legible at small viewport sizes.
  material.fragmentShader = 'uniform vec3 horizonTint;\n' + material.fragmentShader.replace(
    '#include <tonemapping_fragment>',
    `float daylight = smoothstep(0.14, 0.36, vSunDirection.y);
     float alignment = max(0.0, dot(direction, vSunDirection));
     vec3 skyLight = 1.0 - exp(-gl_FragColor.rgb * vec3(0.42, 0.53, 0.8));
     vec3 graded = mix(skyLight * vec3(1.2, 0.84, 0.75), skyLight * vec3(0.75, 1.08, 1.42), daylight);
     vec3 upper = mix(vec3(0.036, 0.235, 0.60), vec3(0.028, 0.31, 0.84), daylight);
     vec3 edge = mix(vec3(1.0, 0.37, 0.045), vec3(0.62, 0.84, 0.99), daylight);
     float height = smoothstep(0.0, 0.45, direction.y);
     vec3 palette = mix(edge, upper, sqrt(height));
     graded = mix(palette, graded, 0.29);
     graded = mix(horizonTint, graded, smoothstep(-0.02, 0.085, direction.y));
     vec3 fire = mix(vec3(1., 0.48, 0.13), vec3(1., 0.92, 0.74), daylight);
     graded += fire * ((1.0 - daylight * 0.82) * (0.36 * pow(alignment, 28.) + 0.67 * pow(alignment, 290.)));
     gl_FragColor.rgb = graded + vec3(8., 6., 3.) * smoothstep(0.99947, 0.9996, alignment);
     #include <tonemapping_fragment>`);
  mesh.name = 'atmosphere';
  mesh.scale.setScalar(14000);
  mesh.frustumCulled = false;
  mesh.renderOrder = 100;
  return {
    mesh,
    follow(camera) { mesh.position.copy(camera.position); },
    dispose() { mesh.geometry.dispose(); material.dispose(); },
  };
}
