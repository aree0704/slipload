// Approach and landing: fly the final to a named strip and put her down. Scored on the
// touchdown (sink rate, centreline, speed, alignment), with points for the glideslope held on
// final and a penalty for a shifted load at touchdown. Used by the ferry and crosswind sorties.

import { createRuleBase, bearingError } from './rule-base.js';
import { scoreLanding, stripCoordinates, landingHeadline } from '../flight/landing-score.js';
import { papiReds } from '../hud/world-labels.js';
import { isShifted } from '../flight/cargo-shift.js';
import { THEME, panel, text } from '../hud/hud-theme.js';
import { formatDistance } from '../core/units.js';
import { stripPoint } from '../terrain/airstrip-flatten.js';

export function createApproachLandingRule(mission, ctx) {
  const rule = createRuleBase(mission, mission.typeLabel || 'LANDING');
  const strip = ctx.world.strips.find((s) => s.id === mission.params.strip) || ctx.world.strips[0];
  rule.strip = strip;
  rule.slopeTime = 0;
  rule.finalTime = 0;
  rule.landed = false;
  rule.waypoints = (mission.params.waypoints ? mission.params.waypoints(ctx.world) : []).map((w) => Object.assign({ done: false }, w));
  rule.current = 0;

  rule.update = function update(c) {
    const state = c.state;
    rule.elapsed += c.dt;
    if (rule.current < rule.waypoints.length) {
      const w = rule.waypoints[rule.current];
      if (Math.hypot(w.x - state.pos.x, w.z - state.pos.z) < (w.radius || 250)) {
        w.done = true;
        rule.current += 1;
        rule.addScore(40, 'Waypoints');
        c.stage.popups.push('+40', w.name, { x: w.x, y: state.pos.y, z: w.z }, 'gold');
      }
    }
    const coords = stripCoordinates(strip, state.pos.x, state.pos.z);
    const onFinal = !state.onGround && coords.along < -strip.length / 2 && coords.along > -strip.length / 2 - 2500 && Math.abs(coords.across) < 200;
    if (onFinal) {
      rule.finalTime += c.dt;
      const papi = papiReds(state, strip);
      rule.papi = papi.reds;
      if (papi.reds === 2) {
        rule.slopeTime += c.dt;
        if (rule.slopeTime > 3) c.radio.event('onGlide');
      } else if (papi.reds < 2) c.radio.event('highFinal');
      else c.radio.event('lowFinal');
    }
    if (!rule.landed && state.onGround && state.touchdown && state.touchdown.settled) {
      if (state.touchdown.strip === strip) {
        rule.landed = true;
        const score = scoreLanding(state.touchdown, state.spec);
        rule.landing = score;
        rule.addScore(score.total * 4, `Landing: ${score.grade}`);
        rule.addScore(Math.round(Math.min(rule.slopeTime, 40) * 3), 'On glideslope');
        if (isShifted(state.cargo)) {
          rule.addScore(-80, 'Load shifted at touchdown');
          rule.note('landedShifted');
        }
        if (score.grade === 'GREASER') rule.note('greasers');
        rule.note('landings');
        c.stage.popups.push(`+${score.total * 4}`, landingHeadline(score), state.pos, score.total >= 75 ? 'good' : 'gold');
      } else if (!state.touchdown.strip) {
        rule.finish(false, 'LANDED OFF THE STRIP');
      }
    }
    if (rule.landed && state.groundSpeed < 1.5) {
      if (rule.waypoints.length && rule.current < rule.waypoints.length) rule.addScore(-60 * (rule.waypoints.length - rule.current), 'Waypoints skipped');
      const fuelLeft = state.fuel / state.spec.fuelCapacity;
      if (mission.params.fuelScore) rule.addScore(Math.round(fuelLeft * 300), 'Fuel left on landing');
      rule.finish(true, `LANDED AT ${strip.name}`);
    }
  };

  rule.panel = function panel_(state) {
    const total = rule.waypoints.length + 1;
    return {
      counterLabel: rule.waypoints.length ? 'LEG' : 'FINAL',
      done: Math.min(rule.current + 1, total),
      total,
      dots: [...rule.waypoints.map((w, i) => (w.done ? 'hit' : i === rule.current ? 'next' : 'todo')), rule.landed ? 'hit' : rule.current >= rule.waypoints.length ? 'next' : 'todo'],
      lines: [`WIND ${Math.round(ctx.wind.fromDeg)}\u00b0 ${Math.round(ctx.wind.knots)} KT  RWY ${strip.name}`],
      tag: rule.slopeTime > 4 ? 'ON SLOPE' : '',
    };
  };

  rule.target = function target(state) {
    if (rule.current < rule.waypoints.length) {
      const w = rule.waypoints[rule.current];
      return { x: w.x, y: w.y || state.pos.y, z: w.z, name: w.name };
    }
    const p = stripPoint(strip, -strip.length / 2 + 60, 0);
    return { x: p.x, y: strip.elevation, z: p.z, name: strip.name };
  };

  rule.callout = function callout(state) {
    if (rule.landed) return { text: state.groundSpeed > 2 ? 'ROLLING OUT: BRAKES (B)' : 'STOPPED', tone: 'good' };
    if (rule.current < rule.waypoints.length) {
      const w = rule.waypoints[rule.current];
      const turn = bearingError(state, w.x, w.z);
      return Math.abs(turn) < 10 ? { text: `ON COURSE FOR ${w.name}`, tone: 'good' } : { text: `TURN ${turn > 0 ? 'RIGHT' : 'LEFT'} ${Math.round(Math.abs(turn))} FOR ${w.name}`, tone: 'warn' };
    }
    const coords = stripCoordinates(strip, state.pos.x, state.pos.z);
    if (coords.along < -strip.length / 2 && coords.along > -strip.length / 2 - 3000 && Math.abs(coords.across) < 250) {
      const papi = papiReds(state, strip);
      if (papi.reds === 2) return { text: Math.abs(coords.across) < 15 ? 'ON GLIDESLOPE  ON CENTRELINE' : 'ON GLIDESLOPE', tone: 'good' };
      return { text: papi.reds < 2 ? 'ABOVE GLIDESLOPE: REDUCE POWER' : 'BELOW GLIDESLOPE: ADD POWER', tone: 'warn' };
    }
    return { text: `JOIN FINAL FOR ${strip.name} ${formatDistance(Math.hypot(strip.x - state.pos.x, strip.z - state.pos.z))}`, tone: 'warn' };
  };

  rule.marks = function marks() {
    const list = rule.waypoints.map((w, i) => ({ x: w.x, z: w.z, kind: 'photo', done: w.done, next: i === rule.current }));
    list.push({ x: strip.x, z: strip.z, kind: 'strip', done: rule.landed, next: rule.current >= rule.waypoints.length });
    return list;
  };

  // Own HUD element: the glideslope and localiser deviation bars.
  rule.drawHud = function drawHud(g, rect, state) {
    panel(g, rect.x, rect.y, rect.w, rect.h, null);
    const coords = stripCoordinates(strip, state.pos.x, state.pos.z);
    const papi = papiReds(state, strip);
    text(g, 'GLIDE', rect.x + 10, rect.y + 17, 11, THEME.cyan);
    const gx = rect.x + 60;
    g.fillStyle = 'rgba(255,255,255,0.15)';
    g.fillRect(gx, rect.y + 10, 160, 8);
    g.fillStyle = THEME.good;
    g.fillRect(gx + 76, rect.y + 7, 8, 14);
    const dev = Math.max(-1, Math.min(1, (papi.angle - 3) / 1.5));
    g.fillStyle = THEME.amber;
    g.beginPath();
    g.arc(gx + 80 + dev * 78, rect.y + 14, 6, 0, Math.PI * 2);
    g.fill();
    text(g, 'LOC', rect.x + 10, rect.y + 34, 11, THEME.cyan);
    g.fillStyle = 'rgba(255,255,255,0.15)';
    g.fillRect(gx, rect.y + 27, 160, 8);
    const loc = Math.max(-1, Math.min(1, coords.across / 60));
    g.fillStyle = THEME.amber;
    g.beginPath();
    g.arc(gx + 80 + loc * 78, rect.y + 31, 6, 0, Math.PI * 2);
    g.fill();
    text(g, `${papi.angle.toFixed(1)}\u00b0  ${Math.round(Math.abs(coords.across))} M ${coords.across > 0 ? 'R' : 'L'}`, rect.x + rect.w - 10, rect.y + 25, 14, THEME.text, 'right');
  };
  return rule;
}
