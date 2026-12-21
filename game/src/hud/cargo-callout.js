// A flight-model CG pin projected into the chase view. Magnify the direction
// arrow alone so centimetres of movement remain visible at chase distance.
import * as THREE from '../../vendor/three.module.min.js';
import { THEME, fitText, roundRect } from './hud-theme.js';
import { isShifted } from '../flight/cargo-shift.js';

const neutral = new THREE.Vector3();
const cg = new THREE.Vector3();
const teal = '#50fff1';

export function drawCargoCallout(g, rect, view, width, height) {
  const { state, camera } = view;
  const { cargo, handling: h } = state;
  if (!cargo.mass || state.crashed) return;
  // Use the port sill as a visible datum. Apply the same CG offset as the flight model.
  neutral.set(-0.65, -0.42, 0).applyQuaternion(state.quat).add(state.pos).project(camera);
  cg.set(-0.65 + h.cgSide, -0.42, h.cgAft).applyQuaternion(state.quat).add(state.pos).project(camera);
  if (Math.abs(cg.z) > 1) return;
  const x = width * (1 + cg.x) / 2, y = height * (1 - cg.y) / 2;
  const dx = width * (cg.x - neutral.x) / 2, dy = height * (neutral.y - cg.y) / 2;
  const shifted = isShifted(cargo);
  const side = Math.abs(cargo.side) >= Math.abs(cargo.aft);
  const direction = side ? cargo.side < 0 ? 'LEFT' : 'RIGHT' : cargo.aft < 0 ? 'FORWARD' : 'AFT';
  const roll = h.rollPull * 180 / Math.PI;
  const pull = Math.abs(roll) < 0.5 ? 'NO ROLL PULL' : `PULLS ${roll < 0 ? 'LEFT' : 'RIGHT'} ${Math.abs(roll).toFixed(1)}°/s`;
  const cm = Math.round(Math.hypot(h.cgSide, h.cgAft) * 100);
  const { x: left, y: top, w, h: size } = rect;
  g.save();
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(left + w - 12, top - 7);
  g.lineTo(left + w - 12, top);
  g.lineWidth = 5;
  g.strokeStyle = THEME.dark;
  g.stroke();
  g.lineWidth = 2;
  g.strokeStyle = teal;
  g.stroke();
  if (cm > 0) {
    g.save();
    g.translate(x - dx, y - dy);
    g.rotate(Math.atan2(dy, dx));
    const length = 23 + Math.min(44, cm * 2.6);
    g.beginPath();
    g.moveTo(0, -3);
    g.lineTo(length - 13, -3);
    g.lineTo(length - 13, -10);
    g.lineTo(length, 0);
    g.lineTo(length - 13, 10);
    g.lineTo(length - 13, 3);
    g.lineTo(0, 3);
    g.closePath();
    g.lineWidth = 4;
    g.strokeStyle = THEME.dark;
    g.stroke();
    g.fillStyle = teal;
    g.fill();
    g.restore();
  }
  g.save();
  g.translate(x, y);
  g.rotate(Math.PI / 4);
  g.fillStyle = THEME.dark;
  g.shadowColor = teal;
  g.shadowBlur = 12;
  g.fillRect(-11, -11, 22, 22);
  g.strokeStyle = teal;
  g.lineWidth = 3;
  g.strokeRect(-8, -8, 16, 16);
  g.fillStyle = '#fff';
  g.fillRect(-3, -3, 6, 6);
  g.restore();
  roundRect(g, left, top, w, size, 6);
  g.fillStyle = 'rgba(4,17,31,0.92)';
  g.fill();
  g.strokeStyle = teal;
  g.stroke();
  const type = cargo.crates > 1 ? 'CRATES' : cargo.crates ? 'CRATE' : 'LOAD';
  const shift = shifted ? `${type} SLID ${direction}` : cm ? `${type} ${direction}` : `${type} CENTRED`;
  fitText(g, shift, left + 10, top + 23, w - 110, 20, shifted ? THEME.gold : THEME.text);
  fitText(g, `CG ${cm} CM`, left + w - 9, top + 22, 82, 15, teal, 'right');
  fitText(g, `${pull}  ·  STALL +${h.stallDeltaKt.toFixed(0)} KT`, left + 10, top + 45, w - 20, 16, THEME.text);
  g.restore();
}
