// Livery: the cheat line along the fuselage, a thin trim line under it and the belly colour band.

import * as THREE from '../../../vendor/three.module.min.js';
import { loftBody } from './part-shapes.js';

// Interpolates the fuselage section (width, height, centre) at a station z.
export function fuselageSectionAt(sections, z) {
  for (let i = 0; i < sections.length - 1; i++) {
    const a = sections[i];
    const b = sections[i + 1];
    if (z >= a.z && z <= b.z) {
      const t = (z - a.z) / (b.z - a.z);
      return { z, w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t, y: (a.y || 0) + ((b.y || 0) - (a.y || 0)) * t };
    }
  }
  const last = z < sections[0].z ? sections[0] : sections[sections.length - 1];
  return { z, w: last.w, h: last.h, y: last.y || 0 };
}

function band(sections, from, to, yOffset, height, grow) {
  const stations = [];
  const steps = 8;
  for (let i = 0; i <= steps; i++) {
    const s = fuselageSectionAt(sections, from + ((to - from) * i) / steps);
    const taper = i === 0 || i === steps ? 0.4 : 1;
    stations.push({ z: s.z, w: s.w + grow, h: Math.min(height, s.h * 0.5) * taper, y: s.y + yOffset });
  }
  return loftBody(stations, 8, 0.35);
}

export function buildLiveryStripes(blueprint, materials) {
  const group = new THREE.Group();
  group.name = 'livery-stripes';
  const s = blueprint.stripe;
  const cheat = new THREE.Mesh(band(blueprint.fuselage, s.from, s.to, s.y, s.height, 0.035), materials.accent);
  cheat.name = 'cheat-line';
  group.add(cheat);
  const pin = new THREE.Mesh(band(blueprint.fuselage, s.from + 0.2, s.to - 0.3, s.y - s.height * 0.95, 0.07, 0.04), materials.trim);
  pin.name = 'pin-stripe';
  group.add(pin);
  return group;
}
