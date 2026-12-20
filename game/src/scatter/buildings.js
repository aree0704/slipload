// Small buildings: cabins, town houses, the airstrip hangar and the alpine hut.

import { mergeParts, box, roof, cylinder } from './geometry-merge.js';

export function cabinGeometry() {
  return mergeParts([
    box(6, 3, 5, 0, 1.5, 0, 0x9a6a3c),
    roof(7, 2.4, 6, 0, 3, 0, 0x7d2f24),
    box(1.1, 2, 0.2, 0, 1, 2.55, 0x4a3320),
    box(0.8, 2.2, 0.8, 2.2, 4.3, -1, 0x6d6d6d),
  ]);
}

// Whitewashed harbour house with a bright roof; tinted per instance for variety.
export function townHouseGeometry() {
  return mergeParts([
    box(7, 5, 6, 0, 2.5, 0, 0xfaf3e0),
    roof(8, 2.8, 7, 0, 5, 0, 0xe2603a),
    box(1.2, 2.2, 0.2, -1.5, 1.1, 3.05, 0x2f6fb0),
    box(1.2, 1.2, 0.2, 1.6, 3.2, 3.05, 0x9fd3ee),
    box(1.2, 1.2, 0.2, 1.6, 1.4, 3.05, 0x9fd3ee),
  ]);
}

export function hangarGeometry() {
  return mergeParts([
    box(18, 6, 16, 0, 3, 0, 0xcfd6dc),
    roof(19, 3.4, 17, 0, 6, 0, 0xd2452f),
    box(12, 4.6, 0.3, 0, 2.3, 8.1, 0x39424d),
    box(5, 3, 5, 12, 1.5, 3, 0xe9e2d0),
    roof(6, 1.6, 6, 12, 3, 3, 0x8d3a2c),
    cylinder(0.12, 0.12, 9, 4, -12, 0, 6, 0xdddddd),
    box(2.6, 0.9, 0.2, -10.7, 8.4, 6, 0xff7a1a),
  ]);
}

export function alpineHutGeometry() {
  return mergeParts([
    box(8, 3.2, 6, 0, 1.6, 0, 0x8a5a36),
    box(8.2, 1.2, 6.2, 0, 0.6, 0, 0x9b9b95),
    roof(9.4, 3.4, 7.4, 0, 3.2, 0, 0x5b2f22),
    box(0.9, 2.6, 0.9, 2.8, 5.4, -1.4, 0x777777),
    box(1.2, 2, 0.2, 0, 1.6, 3.05, 0x3a2a1c),
    box(2.4, 0.2, 1.6, 0, 6.9, 0, 0xf8fbff),
  ]);
}
