// Draws each airstrip as a textured strip on the ground: asphalt with centreline, threshold bars
// and numbers, or a mown grass strip with white corner boards.

import * as THREE from '../../vendor/three.module.min.js';

function runwayNumber(heading) {
  let n = Math.round(heading / 10) % 36;
  if (n <= 0) n += 36;
  return n < 10 ? `0${n}` : `${n}`;
}

function paintAsphalt(g, w, h, strip) {
  g.fillStyle = '#4d5057';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';
    g.fillRect(Math.random() * w, Math.random() * h, 3, 14);
  }
  g.fillStyle = '#f4f1e6';
  g.fillRect(6, 0, 5, h);
  g.fillRect(w - 11, 0, 5, h);
  for (let y = 150; y < h - 150; y += 64) g.fillRect(w / 2 - 3, y, 6, 36);
  for (const end of [0, 1]) {
    g.save();
    if (end === 1) {
      g.translate(w, h);
      g.rotate(Math.PI);
    }
    for (let k = 0; k < 8; k++) g.fillRect(18 + k * ((w - 36) / 8) + 2, 10, (w - 36) / 8 - 6, 46);
    g.font = 'bold 54px sans-serif';
    g.textAlign = 'center';
    g.fillText(runwayNumber(end === 0 ? strip.heading + 180 : strip.heading), w / 2, 118);
    g.fillRect(w * 0.2, 150, 14, 60);
    g.fillRect(w * 0.8 - 14, 150, 14, 60);
    g.restore();
  }
}

function paintGrass(g, w, h) {
  g.fillStyle = '#8fbf4f';
  g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 16) {
    g.fillStyle = (y / 16) % 2 ? 'rgba(255,255,220,0.10)' : 'rgba(20,70,10,0.10)';
    g.fillRect(0, y, w, 16);
  }
  g.fillStyle = 'rgba(120,95,50,0.35)';
  g.fillRect(w / 2 - 22, 30, 12, h - 60);
  g.fillRect(w / 2 + 10, 30, 12, h - 60);
  g.fillStyle = '#ffffff';
  for (let y = 12; y < h; y += 96) {
    g.fillRect(2, y, 10, 30);
    g.fillRect(w - 12, y, 10, 30);
  }
  g.fillRect(0, 0, w, 10);
  g.fillRect(0, h - 10, w, 10);
}

export function createStripTexture(strip) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 1024;
  const g = canvas.getContext('2d');
  if (strip.surface === 'grass') paintGrass(g, canvas.width, canvas.height);
  else paintAsphalt(g, canvas.width, canvas.height, strip);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// One flat quad per strip, laid a little above the levelled ground and turned to its heading.
export function buildRunwayMeshes(strips) {
  const group = new THREE.Group();
  group.name = 'airstrips';
  for (const strip of strips) {
    if (strip.water) continue;
    const geometry = new THREE.PlaneGeometry(strip.width, strip.length);
    geometry.rotateX(-Math.PI / 2);
    const material = new THREE.MeshBasicMaterial({ map: createStripTexture(strip), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(strip.x, strip.elevation + 0.35, strip.z);
    mesh.rotation.y = (-strip.heading * Math.PI) / 180;
    mesh.name = `strip-${strip.id}`;
    group.add(mesh);
  }
  return group;
}
