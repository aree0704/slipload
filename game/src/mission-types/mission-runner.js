// Runs one mission: builds the rule for its type, applies the endings every sortie shares
// (crash, dry tanks on the ground, leaving the charter area) and produces the debrief result.

import { RULE_FACTORIES, MISSION_TYPE_INFO } from './mission-type-registry.js';
import { medalFor } from './medals.js';
import { scoreLanding, isOnStrip } from '../flight/landing-score.js';
import { pressOnMultiplier } from '../decisions/load-shift-decision.js';
import { DIVERT_KEEP } from '../decisions/divert-decision.js';
import { crashHeadline } from '../flight/crash-report.js';
import { isUndamaged } from '../flight/damage-model.js';
import { CORE_HALF } from '../terrain/terrain-grid.js';

const BOUNDARY = CORE_HALF + 900;
const END_DELAY = 2.6;

export function createMissionRunner(mission, ctx) {
  const factory = RULE_FACTORIES[mission.type];
  const rule = factory(mission, ctx);
  let endClock = 0;
  let outClock = 0;
  let result = null;
  let stoppedDry = 0;
  return {
    mission,
    rule,
    typeInfo: MISSION_TYPE_INFO[mission.type],
    get result() {
      return result;
    },
    get ending() {
      return !!rule.finished;
    },
    update(c) {
      const state = c.state;
      if (!rule.finished) {
        rule.multiplier = pressOnMultiplier(rule, state);
        rule.update(c);
        // A divert chosen on a decision card ends the sortie on a full stop at that strip.
        if (rule.divertStrip && state.onGround && state.groundSpeed < 1.5 && !state.crashed && isOnStrip(rule.divertStrip, state.pos.x, state.pos.z, 30)) {
          rule.score = Math.round(rule.score * DIVERT_KEEP);
          rule.ledger = [{ label: `Diverted to ${rule.divertStrip.name} (x${DIVERT_KEEP})`, points: rule.score, count: 1 }];
          rule.finish(true, `DIVERTED TO ${rule.divertStrip.name}`);
        }
        if (rule.finished && rule.finished.success && rule.finishBonus) {
          rule.multiplier = 1;
          rule.addScore(rule.finishBonus, 'Pressed on and finished');
          rule.finishBonus = 0;
        }
        if (state.crashed) {
          rule.finish(false, crashHeadline(state.crashed));
          c.radio.event('crash');
        }
        const out = Math.max(Math.abs(state.pos.x), Math.abs(state.pos.z)) > BOUNDARY;
        if (out) {
          outClock += c.dt;
          if (outClock > 1 && outClock - c.dt <= 1) c.radio.event('boundary');
          if (outClock > 14) rule.finish(false, 'LEFT THE CHARTER AREA');
        } else {
          outClock = 0;
        }
        if (state.fuel <= 0 && state.onGround && state.groundSpeed < 1 && !rule.finished) {
          stoppedDry += c.dt;
          if (stoppedDry > 2) rule.finish(false, 'OUT OF FUEL');
        }
      } else if (!result) {
        // Keep the rule's visuals alive while the ending plays out.
        if (rule.afterFinish) rule.afterFinish(c);
        endClock += c.dt;
        if (endClock >= END_DELAY) result = this.buildResult(state);
      }
    },
    outOfBounds() {
      return outClock > 0 ? Math.max(0, 14 - outClock) : -1;
    },
    buildResult(state) {
      const success = rule.finished.success;
      let landing = null;
      if (state.touchdown && !state.crashed) landing = scoreLanding(state.touchdown, state.spec);
      const rows = rule.ledger.map((r) => ({ label: r.count > 1 ? `${r.label} x${r.count}` : r.label, points: r.points }));
      let score = rule.score;
      if (success && isUndamaged(state)) {
        rows.push({ label: 'No damage', points: 60 });
        score += 60;
      }
      if (success && state.fuel / state.spec.fuelCapacity > 0.25) {
        const bonus = Math.round((state.fuel / state.spec.fuelCapacity) * 40);
        rows.push({ label: 'Fuel in hand', points: bonus });
        score += bonus;
      }
      return {
        missionId: mission.id,
        airframeId: state.spec.id,
        success,
        reason: rule.finished.reason,
        score: success ? score : Math.round(score * 0.25),
        medal: medalFor(mission, score, success),
        rows,
        landing,
        crash: state.crashed,
        time: rule.elapsed,
        events: Object.assign({}, rule.events),
        flight: {
          airTime: state.airTime,
          distance: state.distanceFlown,
          maxG: state.maxG,
          lowestAgl: state.lowestAgl,
          fuelLeft: state.fuel / state.spec.fuelCapacity,
          health: Object.assign({}, state.health),
          touchdowns: state.touchdownCount,
          bestStreak: rule.bestStreak || 0,
        },
        cargo: {
          carried: state.cargo.crates,
          worstShift: state.cargo.worstShift,
          slideMetres: state.cargo.slideMetres,
          jettisoned: state.cargo.jettisoned,
          relashed: state.cargo.relashed,
        },
        diverted: !!rule.divertStrip,
      };
    },
    dispose() {
      rule.dispose();
    },
  };
}
