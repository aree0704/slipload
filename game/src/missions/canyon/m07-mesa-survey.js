// Sortie 7, Emberfall Canyon: photograph the Rimrock Mesa for the land office. One straight
// line, five frames, each inside a heading, height and bank box. A sliding load pulls her off
// heading on every frame unless it is flown back first.

import { airStart } from '../spawn-helpers.js';

const LINE_A = [-3400, -1500];
const LINE_B = [-2000, -3000];

function lineHeading() {
  return ((Math.atan2(LINE_B[0] - LINE_A[0], -(LINE_B[1] - LINE_A[1])) * 180) / Math.PI + 360) % 360;
}

function surveyAltitude(world) {
  let top = 0;
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    top = Math.max(top, world.heightAt(LINE_A[0] + (LINE_B[0] - LINE_A[0]) * t, LINE_A[1] + (LINE_B[1] - LINE_A[1]) * t));
  }
  return top + 150;
}

export const mesaSurvey = {
  id: 'mesa-survey',
  number: 7,
  name: 'MESA SURVEY',
  region: 'canyon',
  type: 'photoSurvey',
  airframe: 'dunlin',
  brief: 'The land office wants five frames of Rimrock Mesa on one line. Hold the heading within 10 degrees, the height within 80 ft and the wings level as each frame passes. The camera crates are loose.',
  objective: 'Five sharp frames on one survey line',
  wind: { from: 250, knots: 8, gust: 3 },
  fuelFraction: 0.7,
  cargo: { mass: 220, crates: 5 },
  start(world) {
    const dx = LINE_B[0] - LINE_A[0];
    const dz = LINE_B[1] - LINE_A[1];
    const len = Math.hypot(dx, dz);
    return airStart(null, LINE_A[0] - (dx / len) * 1400, LINE_A[1] - (dz / len) * 1400, surveyAltitude(world), lineHeading(), 100, { throttle: 0.7 });
  },
  params: {
    headingTolerance: 10,
    altitudeTolerance: 25,
    bankTolerance: 10,
    radius: 100,
    waypoints(world) {
      const altitude = surveyAltitude(world);
      const heading = lineHeading();
      const out = [];
      for (let i = 0; i < 5; i++) {
        const t = i / 4;
        out.push({ x: LINE_A[0] + (LINE_B[0] - LINE_A[0]) * t, z: LINE_A[1] + (LINE_B[1] - LINE_A[1]) * t, altitude, heading });
      }
      return out;
    },
  },
  medals: { bronze: 300, silver: 520, gold: 760 },
};
