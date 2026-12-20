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
  const strip = nearestStrip(ctx.world.strips, state.pos.x, state.pos.z);
  const dist = Math.hypot(strip.x - state.pos.x, strip.z - state.pos.z);
  const speed = Math.max(state.groundSpeed, 30);
  const minutesToStrip = dist / speed / 60;
  const flow = Math.max(fuelFlow(state), 0.05);
  const fuelMinutes = state.fuel / flow / 60;
  const fuelToStrip = Math.round(minutesToStrip * 60 * flow);
  const part = worstPart(state);
  const why = cause === 'fuel' ? `FUEL ${Math.round(fuelMinutes)} MIN LEFT` : `${PART_LABELS[part]} AT ${Math.round(state.health[part] * 100)}%`;
  return {
    id: cause === 'fuel' ? 'divertFuel' : 'divertDamage',
    title: cause === 'fuel' ? 'LOW FUEL' : 'AIRFRAME DAMAGED',
    seconds: 12,
    defaultIndex: 1,
    options: [
      {
        label: `DIVERT TO ${strip.name}`,
        lines: [`${formatDistance(dist)}  ${minutesToStrip.toFixed(1)} MIN  BURNS ${fuelToStrip} KG`, `KEEP ${Math.round(ctx.rule.score * DIVERT_KEEP)} PTS (x${DIVERT_KEEP}), SORTIE ENDS ON LANDING`],
        apply(c) {
          c.rule.divertStrip = strip;
          c.rule.note('diverted');
          c.radio.say(`Copy the divert. ${strip.name} is expecting you.`, 4);
          return [`DIVERTING TO ${strip.name}`, `LAND THERE TO KEEP x${DIVERT_KEEP} OF THE SCORE`];
        },
      },
      {
        label: 'PRESS ON',
        lines: [`+${PRESS_ON_BONUS} PTS IF YOU FINISH  ${why}`, cause === 'fuel' ? 'DRY TANKS MEAN A GLIDE TO WHEREVER' : 'DAMAGE WORSENS WITH G AND SPEED'],
        apply(c) {
          c.rule.finishBonus = (c.rule.finishBonus || 0) + PRESS_ON_BONUS;
          c.rule.note('pressedOn');
          c.radio.say('Your call. Fly it gently and finish the job.', 4);
          return [`+${PRESS_ON_BONUS} PTS ON FINISH`, why];
        },
      },
    ],
  };
}
