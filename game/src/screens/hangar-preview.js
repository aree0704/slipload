// One offscreen view of each real airframe, cached across board selections.
// A small orthographic view keeps the floats, second engine and spray boom legible.
import * as THREE from '../../vendor/three.module.min.js';
import { buildAircraft } from '../aircraft/build-aircraft.js';

const previews = new Map();

export function hangarPreview(renderer, spec) {
  if (previews.has(spec.id)) return previews.get(spec.id);
  const canvas = document.createElement('canvas');
  const width = canvas.width = 300;
  const height = canvas.height = 192;
  const g = canvas.getContext('2d');
  const scene = new THREE.Scene();
  const model = buildAircraft(spec);
  model.setCockpitView(false);
  for (const prop of model.parts.propellers) {
    prop.disc.visible = false;
    prop.ring.visible = false;
    prop.blades.rotation.z = 0.4;
  }
  const span = spec.wingSpan * 0.53;
  const camera = new THREE.OrthographicCamera(-span, span, span * 0.64, -span * 0.64, 1, 60);
  camera.position.set(-14, 10, -13);
  camera.lookAt(0, 0, 0.45);
  const key = new THREE.DirectionalLight(0xffecd4, 1.85);
  key.position.set(-3, 6, -1);
  scene.add(model.group, key, new THREE.HemisphereLight(0xe1f4ff, 0xa4bdd5, 1.9));
  const target = new THREE.WebGLRenderTarget(width, height, { colorSpace: THREE.SRGBColorSpace });
  const prior = renderer.getRenderTarget();
  const color = renderer.getClearColor(new THREE.Color());
  const alpha = renderer.getClearAlpha();
  const pixels = new Uint8Array(width * height * 4);
  try {
    renderer.setRenderTarget(target);
    renderer.setClearColor(0, 0);
    renderer.render(scene, camera);
    renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels);
  } finally {
    renderer.setRenderTarget(prior);
    renderer.setClearColor(color, alpha);
    target.dispose();
    model.dispose();
  }
  const image = g.createImageData(width, height);
  for (let y = 0; y < height; y++) {
    const offset = (height - y - 1) * width * 4;
    image.data.set(pixels.subarray(offset, offset + width * 4), y * width * 4);
  }
  g.putImageData(image, 0, 0);
  previews.set(spec.id, canvas);
  return canvas;
}
