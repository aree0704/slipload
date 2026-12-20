// Where a sortie begins: lined up on a runway, already in the air at a point, or on an approach.

import { stripPoint } from '../terrain/airstrip-flatten.js';
import { fromKnots } from '../core/units.js';

export function findStrip(world, stripId) {
  return world.strips.find((s) => s.id === stripId) || world.strips[0];
}

// Standing on the threshold of a strip, engine running, ready to roll on its heading.
export function runwayStart(world, stripId, reverse) {
  const strip = findStrip(world, stripId);
  const p = stripPoint(strip, reverse ? strip.length / 2 - 40 : -strip.length / 2 + 40, 0);
  return {
    x: p.x,
    z: p.z,
    y: strip.elevation,
    heading: reverse ? (strip.heading + 180) % 360 : strip.heading,
    speed: 0,
    onGround: true,
    throttle: 0.2,
    flaps: 1,
  };
}

// In the air at a height above the higher of terrain and water.
// With no world given, `agl` is taken as height above sea level.
export function airStart(world, x, z, agl, heading, speedKt, extra) {
  const ground = world ? Math.max(world.heightAt(x, z), world.waterLevel) : 0;
  return Object.assign({ x, z, y: ground + agl, heading, speed: fromKnots(speedKt), onGround: false, throttle: 0.7 }, extra || {});
}

// In the air at a fixed altitude.
export function airStartAt(x, y, z, heading, speedKt, extra) {
  return Object.assign({ x, y, z, heading, speed: fromKnots(speedKt), onGround: false, throttle: 0.7 }, extra || {});
}

// On final for a strip: `distance` metres out on the extended centreline, on a 3.5 degree slope.
export function approachStart(world, stripId, distance, speedKt, extra) {
  const strip = findStrip(world, stripId);
  const p = stripPoint(strip, -strip.length / 2 - distance, (extra && extra.offset) || 0);
  const height = Math.tan((3.5 * Math.PI) / 180) * distance + 4;
  return Object.assign({ x: p.x, z: p.z, y: strip.elevation + height, heading: strip.heading, speed: fromKnots(speedKt), onGround: false, throttle: 0.42, flaps: 1 }, extra || {});
}

export function spawnHeight(spawn, spec) {
  return spawn.onGround ? spawn.y + spec.gearHeight : spawn.y;
}
