// Wings: left and right panels, coloured tips, ailerons on hinges, flaps and navigation lights.

import * as THREE from '../../../vendor/three.module.min.js';
import { wingPanel, mirrorX } from './part-shapes.js';

function sideGroup(side) {
  const g = new THREE.Group();
  g.scale.x = side;
  return g;
}

export function buildWings(blueprint, materials) {
  const w = blueprint.wing;
  const group = new THREE.Group();
  group.name = 'wings';
  group.position.set(0, w.y, w.z);
  const tipStart = w.halfSpan - w.tipAccent;
  const chordAt = (x) => w.rootChord + (w.tipChord - w.rootChord) * (x / w.halfSpan);
  const riseAt = (x) => Math.tan((w.dihedralDeg * Math.PI) / 180) * x;
  const leadAt = (x) => w.sweep * (x / w.halfSpan) + (w.rootChord - chordAt(x)) * 0.3;

  const mainGeometry = wingPanel({ span: w.halfSpan, rootChord: w.rootChord, tipChord: w.tipChord, thickness: w.thickness, dihedralDeg: w.dihedralDeg, sweep: w.sweep, steps: 3 });
  const tipGeometry = wingPanel({ span: w.tipAccent, rootChord: chordAt(tipStart) + 0.03, tipChord: w.tipChord + 0.03, thickness: w.thickness * 0.72, dihedralDeg: w.dihedralDeg, sweep: leadAt(w.halfSpan) - leadAt(tipStart), steps: 1 });
  const ailerons = [];
  const flaps = [];
  for (const side of [1, -1]) {
    const half = sideGroup(side);
    half.name = side > 0 ? 'wing-right' : 'wing-left';
    const panel = new THREE.Mesh(mainGeometry, materials.body);
    panel.name = 'wing-panel';
    half.add(panel);
    const tip = new THREE.Mesh(tipGeometry, materials.accent);
    tip.position.set(tipStart, riseAt(tipStart) + 0.02, leadAt(tipStart) - 0.015);
    tip.name = 'wing-tip';
    half.add(tip);
    if (blueprint.racingStripes) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.16, chordAt(tipStart)), materials.accent);
      bar.position.set(tipStart - 0.25, riseAt(tipStart) + 0.012, leadAt(tipStart) + chordAt(tipStart) / 2);
      half.add(bar);
    }

    // Aileron on the outer trailing edge, flap on the inner: thin slabs hinged at their front edge.
    const aileronSpan = w.halfSpan * 0.34;
    const aileronX = w.halfSpan * 0.58;
    const aileron = new THREE.Group();
    aileron.position.set(aileronX, riseAt(aileronX + aileronSpan / 2) + 0.01, leadAt(aileronX) + chordAt(aileronX) * 0.78);
    const aileronMesh = new THREE.Mesh(new THREE.BoxGeometry(aileronSpan, 0.05, chordAt(aileronX) * 0.24), materials.trim);
    aileronMesh.position.set(aileronSpan / 2, 0, chordAt(aileronX) * 0.12);
    aileron.add(aileronMesh);
    aileron.name = 'aileron';
    half.add(aileron);
    ailerons.push({ pivot: aileron, side });

    const flapSpan = w.halfSpan * 0.4;
    const flapX = w.halfSpan * 0.14;
    const flap = new THREE.Group();
    flap.position.set(flapX, riseAt(flapX + flapSpan / 2) - 0.01, leadAt(flapX) + chordAt(flapX) * 0.76);
    const flapMesh = new THREE.Mesh(new THREE.BoxGeometry(flapSpan, 0.06, chordAt(flapX) * 0.26), materials.metal);
    flapMesh.position.set(flapSpan / 2, 0, chordAt(flapX) * 0.13);
    flap.add(flapMesh);
    flap.name = 'flap';
    half.add(flap);
    flaps.push(flap);

    const light = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), side > 0 ? materials.navGreen : materials.navRed);
    light.position.set(w.halfSpan + 0.02, riseAt(w.halfSpan), leadAt(w.halfSpan) + 0.3);
    light.name = 'nav-light';
    half.add(light);
    group.add(half);
  }
  // Centre section joining the two panels over (or under) the cabin.
  const centre = new THREE.Mesh(new THREE.BoxGeometry(1.2, w.thickness * 0.8, w.rootChord * 0.9), materials.body);
  centre.position.set(0, 0.01, w.rootChord * 0.47);
  centre.name = 'wing-centre-section';
  group.add(centre);
  return { group, ailerons, flaps };
}

export { mirrorX };
