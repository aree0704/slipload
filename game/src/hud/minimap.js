// Minimap: a north-up map cut from the baked ground colours, with the course marks, the
// airstrips and the aircraft arrow.

import { THEME, panel, text } from './hud-theme.js';
import { CORE_HALF } from '../terrain/terrain-grid.js';

const MAP_PX = 256;

// Renders the region's baked albedo into a small canvas once per world.
export function buildMinimapImage(world) {
  const canvas = document.createElement('canvas');
  canvas.width = MAP_PX;
  canvas.height = MAP_PX;
  const g = canvas.getContext('2d');
  const image = g.createImageData(MAP_PX, MAP_PX);
  const src = world.albedo.data;
  const n = world.albedo.size;
  const step = n / MAP_PX;
  for (let j = 0; j < MAP_PX; j++) {
    for (let i = 0; i < MAP_PX; i++) {
      const x = -CORE_HALF + ((i + 0.5) / MAP_PX) * CORE_HALF * 2;
      const z = -CORE_HALF + ((j + 0.5) / MAP_PX) * CORE_HALF * 2;
      const k = (Math.floor(j * step) * n + Math.floor(i * step)) * 4;
      const o = (j * MAP_PX + i) * 4;
      const water = world.heightAt(x, z) < world.waterLevel;
      image.data[o] = water ? 40 : src[k];
      image.data[o + 1] = water ? 170 : src[k + 1];
      image.data[o + 2] = water ? 200 : src[k + 2];
      image.data[o + 3] = 255;
    }
  }
  g.putImageData(image, 0, 0);
  return canvas;
}

const MARK_COLORS = { gate: '#ff4fb0', zone: '#ffd84a', fire: '#ff7a2a', swimmer: '#ff5a4f', lane: '#9dff6a', photo: '#58e1ff', strip: '#ffffff' };

export function drawMinimap(g, rect, view) {
  const { world, state, rule } = view;
  panel(g, rect.x, rect.y, rect.w, rect.h);
  const pad = 4;
  const size = rect.w - pad * 2;
  const range = view.mapRange || 2300;
  const ox = rect.x + pad;
  const oy = rect.y + pad;
  const scale = size / (range * 2);
  g.save();
  g.beginPath();
  g.rect(ox, oy, size, size);
  g.clip();
  // Source window of the map image centred on the aircraft.
  const px = ((state.pos.x + CORE_HALF) / (CORE_HALF * 2)) * MAP_PX;
  const pz = ((state.pos.z + CORE_HALF) / (CORE_HALF * 2)) * MAP_PX;
  const span = (range / CORE_HALF) * MAP_PX;
  g.fillStyle = '#31506a';
  g.fillRect(ox, oy, size, size);
  g.imageSmoothingEnabled = true;
  g.drawImage(view.mapImage, px - span / 2, pz - span / 2, span, span, ox, oy, size, size);
  const toX = (wx) => ox + size / 2 + (wx - state.pos.x) * scale;
  const toY = (wz) => oy + size / 2 + (wz - state.pos.z) * scale;

  for (const strip of world.strips) {
    const rad = (strip.heading * Math.PI) / 180;
    const dx = Math.sin(rad) * strip.length * 0.5;
    const dz = -Math.cos(rad) * strip.length * 0.5;
    g.strokeStyle = '#ffffff';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(toX(strip.x - dx), toY(strip.z - dz));
    g.lineTo(toX(strip.x + dx), toY(strip.z + dz));
    g.stroke();
  }
  const marks = rule.marks(state);
  g.lineWidth = 1.5;
  g.strokeStyle = 'rgba(255,255,255,0.75)';
  g.setLineDash([3, 3]);
  g.beginPath();
  let started = false;
  for (const m of marks) {
    if (m.done || m.noLine) continue;
    if (!started) {
      g.moveTo(toX(state.pos.x), toY(state.pos.z));
      started = true;
    }
    g.lineTo(toX(m.x), toY(m.z));
  }
  g.stroke();
  g.setLineDash([]);
  for (const m of marks) {
    const mx = toX(m.x);
    const my = toY(m.z);
    g.fillStyle = m.done ? THEME.good : MARK_COLORS[m.kind] || '#fff';
    g.beginPath();
    g.arc(mx, my, m.next ? 5.5 : 3.5, 0, Math.PI * 2);
    g.fill();
    if (m.next) {
      g.strokeStyle = '#fff';
      g.lineWidth = 1.5;
      g.stroke();
    }
  }
  // Aircraft arrow.
  g.translate(ox + size / 2, oy + size / 2);
  g.rotate((state.heading * Math.PI) / 180);
  g.fillStyle = THEME.amber;
  g.strokeStyle = THEME.dark;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(0, -9);
  g.lineTo(6.5, 7);
  g.lineTo(0, 3.5);
  g.lineTo(-6.5, 7);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
  text(g, 'N', rect.x + rect.w / 2, rect.y + 15, 11, THEME.text, 'center');
}
