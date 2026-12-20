// The paint and materials of one airframe: body, accent, trim, dark rubber, metal and glass.

import * as THREE from '../../vendor/three.module.min.js';

function paint(color, extra) {
  const material = new THREE.MeshPhongMaterial(Object.assign({ color, shininess: 28, specular: 0x575350, flatShading: true, side: THREE.DoubleSide }, extra || {}));
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", `
      float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0);
      float sunEdge = max(dot(normal, directionalLights[0].direction), 0.0);
      outgoingLight += rim * (0.075 + 0.45 * sunEdge) * directionalLights[0].color;
      #include <opaque_fragment>`);
  };
  return material;
}

export function createAircraftMaterials(livery) {
  return {
    body: paint(livery.body, { emissive: livery.body, emissiveIntensity: 0.17 }),
    accent: paint(livery.accent, { emissive: livery.accent, emissiveIntensity: 0.1 }),
    trim: paint(livery.trim),
    dark: paint(0x25272c),
    tyre: paint(0x1b1c20),
    metal: paint(0xc9d0d6),
    glass: paint(0x274a6b, { emissive: 0x3a78a8, emissiveIntensity: 0.35 }),
    windshield: new THREE.MeshPhongMaterial({ color: 0x7ccfff, transparent: true, opacity: 0.22, depthWrite: false }),
    skin: paint(0xffb07c),
    helmet: paint(0xffbd17, { emissive: 0x905020 }),
    hood: paint(livery.body, { specular: 0x151515, emissive: livery.body, emissiveIntensity: 0.14 }),
    interior: paint(0x3a3f47),
    propDisc: new THREE.MeshBasicMaterial({ color: 0xf2fcff, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false }),
    propTip: new THREE.MeshBasicMaterial({ color: 0xffd23c, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }),
    navRed: new THREE.MeshBasicMaterial({ color: 0xff3b30 }),
    navGreen: new THREE.MeshBasicMaterial({ color: 0x35e06a }),
    beacon: new THREE.MeshBasicMaterial({ color: 0xffffff }),
  };
}

export function disposeAircraftMaterials(materials) {
  for (const key of Object.keys(materials)) materials[key].dispose();
}
