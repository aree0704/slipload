// Cargo air drop: put crates on marked zones. SPACE releases one crate on a small chute; it
// drifts with the wind on the way down. Points by distance from the bullseye; every crate out
// lightens the aircraft, and whatever is left keeps sliding where it was.

import * as THREE from '../../vendor/three.module.min.js';
import { createRuleBase, bearingError } from './rule-base.js';
import { unloadCrates } from '../flight/cargo-shift.js';
import { emitSplash } from '../effects/spray-effects.js';
import { THEME, panel, text, fitText } from '../hud/hud-theme.js';
import { formatClock } from '../core/units.js';

const DRIFT = new THREE.Vector3();
const HIT_POINTS = 160;

// Where a crate released now would land: the same chute model the falling objects use.
export function predictCrateLanding(state, env, wind, out) {
  wind.drift(DRIFT);
  let x = state.pos.x;
  let y = state.pos.y - 1.5;
  let z = state.pos.z;
  let vx = state.vel.x * 0.85;
  let vy = Math.min(state.vel.y, 0) - 1;
  let vz = state.vel.z * 0.85;
  const dt = 0.1;
  for (let i = 0; i < 600; i++) {
    const k = Math.min(1, 0.9 * dt);
    vx += (DRIFT.x - vx) * k;
    vz += (DRIFT.z - vz) * k;
    vy += (-9 - vy) * Math.min(1, 1.6 * dt);
    x += vx * dt;
    y += vy * dt;
    z += vz * dt;
    const ground = Math.max(env.heightAt(x, z), env.waterLevel ?? -1e9);
    if (y <= ground + 0.6) break;
  }
  out.x = x;
  out.z = z;
  out.y = Math.max(env.heightAt(x, z), env.waterLevel ?? -1e9);
  out.time = 0;
  return out;
}

export function dropPoints(distance, radius) {
  if (distance > radius * 2.2) return 0;
  return Math.round(HIT_POINTS * Math.max(0.15, 1 - distance / (radius * 2.2)));
}

export function createAirDropRule(mission, ctx) {
  const rule = createRuleBase(mission, 'AIR DROP');
  const params = mission.params;
  const zones = params.zones(ctx.world).map((z) => Object.assign({ radius: params.radius || 22, done: false, result: null }, z));
  for (const zone of zones) zone.y = Math.max(ctx.world.heightAt(zone.x, zone.z), ctx.world.waterLevel);
  rule.zones = zones;
  rule.current = 0;
  rule.drops = 0;
  rule.hits = 0;
  rule.perfect = 0;
  rule.prediction = { x: 0, y: 0, z: 0 };
  let cooldown = 0;

  function nextOpen() {
    const i = zones.findIndex((z) => !z.done);
    return i < 0 ? zones.length : i;
  }

  function release(c) {
    const state = c.state;
    if (state.cargo.crates <= 0) return;
    unloadCrates(state.cargo, 1);
    rule.drops += 1;
    const zone = zones[rule.current];
    c.stage.drops.drop('crate', state.pos, state.vel, (o) => {
      const d = Math.hypot(o.x - zone.x, o.z - zone.z);
      const points = dropPoints(d, zone.radius);
      if (o.onWater) emitSplash(c.stage.smoke, c.stage.rng, o.x, c.world.waterLevel, o.z, 1);
      if (points > 0) {
        const earned = rule.addScore(points, 'Crates on target');
        rule.hits += 1;
        rule.note('dropHits');
        if (d < zone.radius * 0.35) {
          rule.perfect += 1;
          rule.note('perfectDrops');
        }
        zone.done = true;
        zone.result = Math.round(d);
        c.stage.popups.push(`+${earned}`, `${Math.round(d)} M FROM MARK`, { x: o.x, y: o.y + 8, z: o.z }, 'gold');
        c.radio.event(d < zone.radius ? 'dropHit' : 'dropNear');
      } else {
        rule.note('dropMisses');
        c.stage.popups.push('WIDE', `${Math.round(d)} M OFF`, { x: o.x, y: o.y + 8, z: o.z }, 'bad');
        c.radio.event('dropMiss');
      }
      rule.current = nextOpen();
      if (rule.current >= zones.length) {
        rule.addScore(Math.max(0, Math.round(((params.parTime || 150) - rule.elapsed) * 2)), 'Time under par');
        rule.finish(true, `${rule.hits} OF ${zones.length} ZONES SUPPLIED`);
      }
    });
  }

  rule.update = function update(c) {
    rule.elapsed += c.dt;
    cooldown -= c.dt;
    predictCrateLanding(c.state, c.env, c.wind, rule.prediction);
    if (c.controls.action && cooldown <= 0 && rule.current < zones.length && !c.state.onGround) {
      cooldown = 0.8;
      release(c);
    }
    if (c.state.cargo.crates <= 0 && !rule.finished && c.stage.drops.objects.every((o) => o.landed)) {
      rule.finish(rule.hits >= Math.ceil(zones.length / 2), `OUT OF CRATES: ${rule.hits} OF ${zones.length} SUPPLIED`);
    }
    const marks = zones.map((z, i) => ({ x: z.x, y: z.y, z: z.z, radius: z.radius, color: z.done ? 0x4ef08a : i === rule.current ? 0xffd23c : 0xff8a3c, beam: z.done ? 0 : 90 }));
    marks.push({ x: rule.prediction.x, y: rule.prediction.y, z: rule.prediction.z, radius: 6, color: 0x58e1ff, beam: 0 });
    c.stage.markers.set(marks, c.time);
  };

  rule.panel = function panel_() {
    return {
      counterLabel: 'DROPS',
      done: rule.hits,
      total: zones.length,
      dots: zones.map((z, i) => (z.done ? 'hit' : i === rule.current ? 'next' : 'todo')),
      lines: [`CRATES ABOARD ${ctx.state.cargo.crates}   TIME ${formatClock(rule.elapsed)}`],
      tag: rule.perfect > 0 ? `${rule.perfect} BULLSEYE` : '',
    };
  };

  rule.target = function target() {
    const zone = zones[Math.min(rule.current, zones.length - 1)];
    return { x: zone.x, y: zone.y + 10, z: zone.z, name: zone.name || `ZONE ${Math.min(rule.current + 1, zones.length)}` };
  };

  rule.callout = function callout(state) {
    if (rule.current >= zones.length) return { text: 'ALL ZONES SUPPLIED', tone: 'good' };
    const zone = zones[rule.current];
    const miss = Math.hypot(rule.prediction.x - zone.x, rule.prediction.z - zone.z);
    if (miss < zone.radius) return { text: `DROP NOW: ON THE MARK (${Math.round(miss)} M)`, tone: 'good' };
    const turn = bearingError(state, zone.x, zone.z);
    if (Math.abs(turn) > 12) return { text: `TURN ${turn > 0 ? 'RIGHT' : 'LEFT'} ${Math.round(Math.abs(turn))} FOR ${zone.name || 'THE ZONE'}`, tone: 'warn' };
    return { text: `HOLD COURSE: CRATE WOULD LAND ${Math.round(miss)} M OFF`, tone: 'warn' };
  };

  rule.marks = function marks() {
    return zones.map((z, i) => ({ x: z.x, z: z.z, kind: 'zone', done: z.done, next: i === rule.current }));
  };

  // Own HUD element: the drift readout under the centre view.
  rule.drawHud = function drawHud(g, rect, state, view) {
    panel(g, rect.x, rect.y, rect.w, rect.h, null, THEME.amber);
    const zone = zones[Math.min(rule.current, zones.length - 1)];
    const dx = rule.prediction.x - state.pos.x;
    const dz = rule.prediction.z - state.pos.z;
    const ahead = Math.hypot(dx, dz);
    const miss = Math.hypot(rule.prediction.x - zone.x, rule.prediction.z - zone.z);
    text(g, 'CRATE DRIFT', rect.x + 10, rect.y + 17, 11, THEME.amber);
    text(g, `LANDS ${Math.round(ahead)} M AHEAD`, rect.x + 10, rect.y + 33, 12.5, THEME.text);
    fitText(g, `${Math.round(miss)} M FROM MARK  WIND ${Math.round(view.wind.knots)} KT`, rect.x + 190, rect.y + 25, rect.w - 200, 14, miss < zone.radius ? THEME.good : THEME.amber);
  };
  return rule;
}
