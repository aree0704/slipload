// The divert decision, raised by low fuel or serious damage: land at the nearest strip now and
// bank most of the score, or press on for a finish bonus with the numbers against you.

import { nearestStrip } from '../terrain/airstrip-flatten.js';
import { fuelFlow } from '../flight/fuel-system.js';
import { formatDistance } from '../core/units.js';
import { PART_LABELS, worstPart } from '../flight/damage-model.js';

export const DIVERT_KEEP = 0.7;
export const PRESS_ON_BONUS = 90;

export function buildDivertDecision(ctx, cause) {
  const state = ctx.state;
  // A sea lane is a ditching for wheels, even when it is the closest strip.
  const strips = state.spec.floats ? ctx.world.strips : ctx.world.strips.filter(s => !s.water);
  const strip = nearestStrip(strips, state.pos.x, state.pos.z);
  function risk() {
    if (cause === 'fuel') {
      const minutes = state.fuel / Math.max(fuelFlow(state), 0.05) / 60;
      return `${minutes.toFixed(1)} MIN FUEL`;
    }
    const part = worstPart(state);
    return `${PART_LABELS[part]} AT ${Math.round(state.health[part] * 100)}%`;
  }
  return {
    id: cause === 'fuel' ? 'divertFuel' : 'divertDamage',
    title: cause === 'fuel' ? 'LOW FUEL' : 'AIRFRAME DAMAGED',
    seconds: 20,
    defaultIndex: 1,
    options: [
      {
        label: `DIVERT TO ${strip.name}`,
        get consequence() {
          const dist = Math.hypot(strip.x - state.pos.x, strip.z - state.pos.z);
          return `${formatDistance(dist)}  ·  LAND TO KEEP ${Math.round(DIVERT_KEEP * 100)}% OF SCORE`;
        },
        apply(c) {
          c.rule.divertStrip = strip;
          c.rule.note('diverted');
          c.radio.say(`Copy the divert. ${strip.name} is expecting you.`, 4);
          return [`DIVERTING TO ${strip.name}`, `LAND THERE TO KEEP x${DIVERT_KEEP} OF THE SCORE`];
        },
      },
      {
        label: 'PRESS ON',
        get consequence() {
          return `+${PRESS_ON_BONUS} PTS ON FINISH  ·  ${risk()}`;
        },
        apply(c) {
          c.rule.finishBonus = (c.rule.finishBonus || 0) + PRESS_ON_BONUS;
          c.rule.note('pressedOn');
          c.radio.say('Your call. Fly it gently and finish the job.', 4);
          return [`+${PRESS_ON_BONUS} PTS ON FINISH`, risk()];
        },
      },
    ],
  };
}
