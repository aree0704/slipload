// Unit conversions between the simulation (metres, seconds, kilograms) and the cockpit (knots, feet).

export const MS_TO_KT = 1.943844;
export const M_TO_FT = 3.28084;
export const GRAVITY = 9.81;
export const AIR_DENSITY = 1.225;

export function toKnots(metresPerSecond) {
  return metresPerSecond * MS_TO_KT;
}

export function fromKnots(knots) {
  return knots / MS_TO_KT;
}

export function toFeet(metres) {
  return metres * M_TO_FT;
}

export function fromFeet(feet) {
  return feet / M_TO_FT;
}

export function toFeetPerMinute(metresPerSecond) {
  return metresPerSecond * M_TO_FT * 60;
}

export function toNauticalMiles(metres) {
  return metres / 1852;
}

export function formatDistance(metres) {
  if (metres >= 1852) return `${(metres / 1852).toFixed(1)} NM`;
  return `${Math.round(metres / 10) * 10} M`;
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}
