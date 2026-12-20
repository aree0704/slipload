// Names the cause of a crash in plain words, so the debrief reads as what happened.

import { toFeetPerMinute, toKnots } from '../core/units.js';

export const CRASH_CAUSES = {
  terrain: 'FLEW INTO TERRAIN',
  hardImpact: 'HIT THE GROUND TOO HARD',
  noseFirst: 'NOSE-FIRST IMPACT',
  wingStrike: 'WINGTIP STRUCK THE GROUND',
  ditched: 'DITCHED IN WATER WITHOUT FLOATS',
  waterImpact: 'HIT THE WATER TOO HARD',
  stallSpin: 'STALLED AND SPUN IN',
  overrun: 'RAN OFF INTO ROUGH GROUND',
  structural: 'AIRFRAME BROKE UP IN FLIGHT',
  obstacle: 'STRUCK AN OBSTACLE',
};

// Builds the crash record the flight state carries and the debrief prints.
export function buildCrashReport(state, causeKey, detail) {
  const sinkFpm = Math.round(toFeetPerMinute(Math.max(0, -state.vel.y)) / 10) * 10;
  const speedKt = Math.round(toKnots(state.vel.length()));
  const bankDeg = Math.round((state.bank * 180) / Math.PI);
  const lines = [];
  lines.push(`${speedKt} KT at impact, sinking ${sinkFpm} FPM, bank ${bankDeg} DEG`);
  if (state.stalled || causeKey === 'stallSpin') lines.push('The wing was stalled: airspeed below stall with the nose high.');
  if (causeKey === 'terrain') lines.push(detail || 'The slope ahead was steeper than the climb.');
  if (causeKey === 'hardImpact') lines.push('Sink rate was far past what the gear can take. Flare earlier and carry power.');
  if (causeKey === 'noseFirst') lines.push('The nose was below the horizon at touchdown. Round out before the ground.');
  if (causeKey === 'wingStrike') lines.push('Too much bank close to the ground. Level the wings before touchdown.');
  if (causeKey === 'ditched') lines.push('Wheels do not float. Only the floatplane lands on water.');
  if (causeKey === 'waterImpact') lines.push('Floats dug in. Touch the water level and slow.');
  if (causeKey === 'structural') lines.push('Speed or g went beyond the airframe limit until it failed.');
  if (state.fuel <= 0) lines.push('The tanks were dry.');
  return {
    key: causeKey,
    cause: CRASH_CAUSES[causeKey] || 'CRASHED',
    lines,
    sinkFpm,
    speedKt,
    time: state.time,
  };
}

export function crashHeadline(report) {
  return report ? `CRASH: ${report.cause}` : '';
}
