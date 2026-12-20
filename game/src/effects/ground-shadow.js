// The aircraft's shadow on the ground: a soft dark aircraft-shaped decal laid on the surface
// under the aircraft along the sun direction. It is the pilot's best height cue near the ground.

import * as THREE from '../../vendor/three.module.min.js';

function shadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, 128, 128);
  g.filter = 'blur(5px)';
  g.fillStyle = 'rgba(0,0,0,1)';
  g.fillRect(8, 44, 112, 16);
  g.fillRect(56, 18, 16, 96);
  g.fillRect(40, 98, 48, 9);
  return new THREE.CanvasTexture(canvas);
}

export function createGroundShadow(sunDirection) {
  const texture = shadowTexture();
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0.4, depthWrite: false, color: 0x000000, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const geometry = new THREE.PlaneGeometry(1, 1);
  geometry.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'aircraft-shadow';
  mesh.renderOrder = 2;
  const sun = new THREE.Vector3().fromArray(sunDirection).normalize();
  const normal = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const tilt = new THREE.Quaternion();
  const turn = new THREE.Quaternion();
  return {
    mesh,
    update(state, env) {
      const span = state.spec.wingSpan * 1.15;
      // Follow the sun ray from the aircraft down to the surface (two refinements).
      let gx = state.pos.x;
      let gz = state.pos.z;
      let gy = Math.max(env.heightAt(gx, gz), env.waterLevel ?? -1e9);
      for (let i = 0; i < 2; i++) {
        const drop = (state.pos.y - gy) / Math.max(sun.y, 0.2);
        gx = state.pos.x - sun.x * drop;
        gz = state.pos.z - sun.z * drop;
        gy = Math.max(env.heightAt(gx, gz), env.waterLevel ?? -1e9);
      }
      const height = Math.max(0, state.pos.y - gy);
      mesh.visible = height < 420 && !state.crashed;
      if (!mesh.visible) return;
      const e = 5;
      const hx = env.heightAt(gx + e, gz) - env.heightAt(gx - e, gz);
      const hz = env.heightAt(gx, gz + e) - env.heightAt(gx, gz - e);
      if (gy <= (env.waterLevel ?? -1e9) + 0.01) normal.set(0, 1, 0);
      else normal.set(-hx, 2 * e, -hz).normalize();
      tilt.setFromUnitVectors(up, normal);
      turn.setFromAxisAngle(up, (-state.heading * Math.PI) / 180);
      mesh.quaternion.copy(tilt).multiply(turn);
      mesh.position.set(gx, gy + 0.3, gz);
      const spread = 1 + height / 260;
      mesh.scale.set(span * spread, 1, span * spread);
      material.opacity = 0.42 * (1 - height / 420);
    },
    dispose() {
      texture.dispose();
      material.dispose();
      geometry.dispose();
    },
  };
}
