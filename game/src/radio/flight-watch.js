// Flight watch: looks at the aircraft every step and raises the radio events that react to how
// it is being flown (stall, sink near the ground, low fuel, hard touchdown, a greaser).

import { fuelWarningLevel } from '../flight/fuel-system.js';
import { toFeetPerMinute } from '../core/units.js';

export function createFlightWatch(radio) {
  let lastTouchdowns = 0;
  let lastDamage = 0;
  let wasAirborne = false;
  let fuelLevel = 'ok';
  let lastBounces = 0;
  let engineWasOut = false;
  return {
    update(state, env) {
      if (state.crashed) return;
      if (!state.onGround) {
        if (state.stalled && state.agl > 3) radio.event('stall');
        else if (state.airspeed < state.stallSpeed * 1.12 && state.agl > 25) radio.event('slow');
        if (state.verticalSpeed < -7 && state.agl < 130 && state.agl > 4) radio.event('sink');
        // Rising ground ahead within four seconds of flight.
        const ax = state.pos.x + state.vel.x * 4;
        const az = state.pos.z + state.vel.z * 4;
        const ahead = Math.max(env.heightAt(ax, az), env.waterLevel ?? -1e9);
        if (state.pos.y + state.vel.y * 4 < ahead + 6 && state.agl > 12 && state.groundSpeed > 25) radio.event('terrain');
        if (state.airspeed > state.spec.neverExceed) radio.event('overspeed');
        if (state.gLoad > state.spec.gLimit) radio.event('overG');
        if (state.spec.retractable && !state.gearDown && state.agl < 60 && state.verticalSpeed < -1) radio.event('gearUp');
        if (!wasAirborne && state.agl > 15) {
          wasAirborne = true;
          if (state.liftoffs) radio.event('airborne');
        }
      } else {
        wasAirborne = false;
      }
      const level = fuelWarningLevel(state);
      if (level !== fuelLevel) {
        fuelLevel = level;
        if (level === 'low') radio.event('lowFuel');
        if (level === 'reserve') radio.event('reserveFuel');
        if (level === 'empty') radio.event('fuelOut');
      }
      if (state.engine.failed && !engineWasOut) {
        engineWasOut = true;
        radio.event('engineOut');
      }
      if ((state.damageEvents || 0) > lastDamage) {
        lastDamage = state.damageEvents;
        radio.event('damage');
      }
      if (state.touchdown && state.touchdown.bounces > lastBounces) {
        lastBounces = state.touchdown.bounces;
        radio.event('bounce');
      }
      if (state.touchdownCount > lastTouchdowns && state.touchdown && state.touchdown.settled && state.onGround) {
        lastTouchdowns = state.touchdownCount;
        lastBounces = 0;
        const fpm = toFeetPerMinute(state.touchdown.sink);
        if (!state.touchdown.strip && state.touchdown.surface !== 'water') radio.event('offStrip');
        else if (fpm < 180) radio.event('touchdownGreat');
        else if (fpm < 420) radio.event('touchdownGood');
        else radio.event('touchdownHard');
      }
    },
  };
}
