// Fuel burn by throttle setting, endurance estimate and the low-fuel thresholds the radio reacts to.

import { engineIsProducing } from './engine-thrust.js';

export const LOW_FUEL_FRACTION = 0.2;
export const RESERVE_FUEL_FRACTION = 0.08;

// Burn in kg per second: idle flow plus a share that grows with throttle.
export function fuelFlow(state) {
  if (!engineIsProducing(state)) return 0;
  const spec = state.spec;
  return spec.fuelBurnIdle + (spec.fuelBurnFull - spec.fuelBurnIdle) * Math.pow(state.throttle, 1.4);
}

export function burnFuel(state, dt) {
  const flow = fuelFlow(state);
  state.fuel = Math.max(0, state.fuel - flow * dt);
  return flow;
}

// Minutes left at the current throttle; the systems panel shows it beside the fuel bar.
export function enduranceMinutes(state) {
  const flow = fuelFlow(state);
  if (flow <= 0) return 0;
  return state.fuel / flow / 60;
}

export function fuelWarningLevel(state) {
  const fraction = state.fuel / state.spec.fuelCapacity;
  if (fraction <= 0) return 'empty';
  if (fraction < RESERVE_FUEL_FRACTION) return 'reserve';
  if (fraction < LOW_FUEL_FRACTION) return 'low';
  return 'ok';
}
