// Only the WebGL scene passes through HDR, glare and edge smoothing. The HUD
// is drawn directly into its own canvas at its existing resolution and cadence.
import * as THREE from '../../vendor/three.module.min.js';
import { EffectComposer } from '../../vendor/three-addons/postprocessing/EffectComposer.js';
import { RenderPass } from '../../vendor/three-addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../../vendor/three-addons/postprocessing/UnrealBloomPass.js';
import { SMAAPass } from '../../vendor/three-addons/postprocessing/SMAAPass.js';
import { OutputPass } from '../../vendor/three-addons/postprocessing/OutputPass.js';

export function createFlightComposer(renderer, scene, camera) {
  const composer = new EffectComposer(renderer);
  const bloom = new UnrealBloomPass(new THREE.Vector2(640, 360), 0.19, 0.23, 1.04);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(new SMAAPass());
  composer.addPass(new OutputPass());
  // Use physical pixels here. A single resize also handles changing display scale.
  composer.setPixelRatio(1);
  return {
    resize() {
      const { width, height } = renderer.domElement;
      composer.setSize(width, height);
      bloom.setSize(Math.ceil(width / 2), Math.ceil(height / 2));
    },
    render(dt) { composer.render(dt); },
  };
}
