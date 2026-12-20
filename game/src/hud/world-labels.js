// Labels pinned to things in the world: the next ring with its distance and speed band, each
// runway in view with its number, distance and a PAPI light row, and the marker where the
// aircraft will touch down or stop.

import * as THREE from '../../vendor/three.module.min.js';
import { THEME, outlinedText, roundRect, text, fontOf } from './hud-theme.js';
import { formatDistance, toKnots } from '../core/units.js';
import { stripPoint } from '../terrain/airstrip-flatten.js';

const POINT = new THREE.Vector3();

// Projects a world point to HUD pixels; returns false when it is behind the camera.
export function projectToHud(camera, x, y, z, width, height, out) {
  POINT.set(x, y, z).project(camera);
  if (POINT.z > 1 || POINT.z < -1) return false;
  out.x = (POINT.x * 0.5 + 0.5) * width;
  out.y = (-POINT.y * 0.5 + 0.5) * height;
  return true;
}

function tag(g, x, y, lines, color, align) {
  g.font = fontOf(12.5);
  let w = 0;
  for (const line of lines) w = Math.max(w, g.measureText(line).width);
  w += 14;
  const h = lines.length * 15 + 6;
  const left = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
  roundRect(g, left, y, w, h, 4);
  g.fillStyle = 'rgba(6, 16, 31, 0.8)';
  g.fill();
  // Halo belongs only to the box edge. Keep the glyphs sharp on the HUD.
  g.save();
  g.shadowColor = color;
  g.shadowBlur = 6;
  g.strokeStyle = color;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  for (let i = 0; i < lines.length; i++) text(g, lines[i], left + 7, y + 15 + i * 15, 12.5, i === 0 ? color : THEME.text);
  return { left, w, h };
}

// Number of red PAPI lights (0 to 4) for the approach angle to a strip's touchdown zone.
export function papiReds(state, strip) {
  const aim = stripPoint(strip, -strip.length / 2 + 120, 0);
  const dist = Math.hypot(aim.x - state.pos.x, aim.z - state.pos.z);
  const height = state.pos.y - state.spec.gearHeight - strip.elevation;
  const angle = (Math.atan2(height, Math.max(dist, 1)) * 180) / Math.PI;
  let reds = 0;
  for (const limit of [2.5, 2.83, 3.17, 3.5]) if (angle < limit) reds++;
  return { reds, angle, dist };
}

export function runwayNumberOf(strip) {
  let n = Math.round(strip.heading / 10) % 36;
  if (n <= 0) n += 36;
  return n < 10 ? `0${n}` : `${n}`;
}

const SCREEN = { x: 0, y: 0 };
const SCREEN_B = { x: 0, y: 0 };

export function drawRingLabel(g, camera, width, height, target, state, speedBand) {
  if (!target || !target.radius) return;
  if (!projectToHud(camera, target.x, target.y + target.radius * 1.15, target.z, width, height, SCREEN)) return;
  if (SCREEN.x < 320 || SCREEN.x > width - 320 || SCREEN.y < 100 || SCREEN.y > 520) return;
  const dist = Math.hypot(target.x - state.pos.x, target.z - state.pos.z);
  const lines = [`${target.name}  ${formatDistance(dist)}`];
  if (speedBand) {
    const kt = toKnots(state.airspeed);
    const inBand = kt >= speedBand[0] && kt <= speedBand[1];
    lines.push(`${speedBand[0]}-${speedBand[1]} KT  ${inBand ? 'IN BAND' : kt < speedBand[0] ? 'TOO SLOW' : 'TOO FAST'}`);
  }
  tag(g, SCREEN.x, SCREEN.y - lines.length * 15 - 10, lines, '#ff4fb0', 'center');
}

export function drawRunwayLabels(g, camera, width, height, strips, state, gate) {
  let nearest = null;
  let nearestDist = Infinity;
  for (const strip of strips) {
    const d = Math.hypot(strip.x - state.pos.x, strip.z - state.pos.z);
    if (d < nearestDist) {
      nearestDist = d;
      nearest = strip;
    }
  }
  for (const strip of strips) {
    const near = stripPoint(strip, -strip.length / 2, 0);
    const dist = Math.hypot(strip.x - state.pos.x, strip.z - state.pos.z);
    // Far strips are labelled only when they are the nearest one, so labels never pile up.
    if (dist > 2500 || (dist > 1500 && strip !== nearest)) continue;
    if (!projectToHud(camera, strip.x, strip.elevation + 2, strip.z, width, height, SCREEN)) continue;
    if (SCREEN.x < 318 || SCREEN.x > width - 318 || SCREEN.y < 110 || SCREEN.y > 548) continue;
    const papi = papiReds(state, strip);
    // Keep the box clear of the tape columns; the leader line still points at the runway.
    let lx = Math.min(width - 450, Math.max(450, SCREEN.x));
    if (gate?.radius && projectToHud(camera, gate.x, gate.y, gate.z, width, height, SCREEN_B)) {
      const gx = SCREEN_B.x;
      if (Math.abs(lx - gx) < 168) lx = gx + (gx < width / 2 ? 168 : -168);
    }
    const ly = Math.max(168, SCREEN.y - (gate?.radius ? 77 : 62));
    g.strokeStyle = '#ffffff';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(SCREEN.x, SCREEN.y);
    g.lineTo(lx, ly + 40);
    g.stroke();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(SCREEN.x, SCREEN.y, 3, 0, Math.PI * 2);
    g.fill();
    const box = tag(g, lx, ly, [`RWY ${runwayNumberOf(strip)}  ${strip.name}`, `${formatDistance(dist)}  ${strip.surface === 'grass' ? 'GRASS' : strip.water ? 'WATER' : 'ASPHALT'} ${Math.round(strip.length)} M`, 'PAPI'], '#ffffff', 'center');
    // PAPI row: red lights from the left, white for the rest.
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i < papi.reds ? '#ff3b30' : '#ffffff';
      g.beginPath();
      g.arc(box.left + 50 + i * 15, ly + 40.5, 5, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.6)';
      g.lineWidth = 1;
      g.stroke();
    }
    const word = papi.reds === 2 ? 'ON SLOPE' : papi.reds > 2 ? 'LOW' : 'HIGH';
    text(g, word, box.left + 114, ly + 45, 11.5, papi.reds === 2 ? THEME.good : THEME.amber);
    void near;
  }
}

export function drawTouchdownMarker(g, camera, width, height, prediction, below) {
  if (!prediction.valid) return;
  if (!projectToHud(camera, prediction.x, prediction.y + 1, prediction.z, width, height, SCREEN)) return;
  if (SCREEN.x < 330 || SCREEN.x > width - 330 || SCREEN.y < 130 || SCREEN.y > 540) return;
  const color = prediction.kind === 'glide' ? THEME.cyan : THEME.amber;
  g.strokeStyle = color;
  g.lineWidth = 2.5;
  g.beginPath();
  g.ellipse(SCREEN.x, SCREEN.y, 17, 6.5, 0, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.moveTo(SCREEN.x - 8, SCREEN.y - 16);
  g.lineTo(SCREEN.x, SCREEN.y - 5);
  g.lineTo(SCREEN.x + 8, SCREEN.y - 16);
  g.stroke();
  const label = prediction.kind === 'glide' ? 'ENGINE-OUT REACH' : prediction.kind === 'stop' ? 'STOPS HERE' : 'TOUCHDOWN';
  const left = SCREEN.x > width - 540;
  outlinedText(g, `${label} ${formatDistance(prediction.distance)}`, SCREEN.x + (below ? -12 : left ? -24 : 24), SCREEN.y + (below ? 34 : 5), 12, color, left ? 'right' : 'left');

}
