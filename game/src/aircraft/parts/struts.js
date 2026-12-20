// Wing struts: the V of braces from the lower fuselage to each wing on the high-wing airframes.

import * as THREE from '../../../vendor/three.module.min.js';
import { strutBetween } from './part-shapes.js';

export function buildStruts(blueprint, materials) {
  const group = new THREE.Group();
  group.name = 'wing-struts';
  for (const strut of blueprint.struts) {
    for (const side of [1, -1]) {
      const from = [strut.from[0] * side, strut.from[1], strut.from[2]];
      const to = [strut.to[0] * side, strut.to[1], strut.to[2]];
      const mesh = new THREE.Mesh(strutBetween(from, to, 0.045, 2.6), materials.trim);
      mesh.name = side > 0 ? 'strut-right' : 'strut-left';
      group.add(mesh);
    }
  }
  if (blueprint.struts.length >= 2) {
    // Jury strut tying the pair together halfway up.
    for (const side of [1, -1]) {
      const a = blueprint.struts[0];
      const b = blueprint.struts[1];
      const mid = (s) => [((s.from[0] + s.to[0]) / 2) * side, (s.from[1] + s.to[1]) / 2, (s.from[2] + s.to[2]) / 2];
      const mesh = new THREE.Mesh(strutBetween(mid(a), mid(b), 0.03, 1.5), materials.trim);
      mesh.name = 'jury-strut';
      group.add(mesh);
    }
  }
  return group;
}
