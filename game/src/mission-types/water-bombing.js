// Water bombing: skim the water at low height and enough speed to scoop the tank full, climb out
// heavy, and drop the water on the fires (SPACE). Water in the tank is a load like any other but
// it sloshes: the tank's grip is weaker than the cargo net's, so a full tank walks the CG in
// gentler turns. Each drop knocks a fire's intensity down by how close it lands.

import { createRuleBase, bearingError } from './rule-base.js';
import { createFire, emitFire, douseFire } from '../effects/fire-emitter.js';
import { emitWaterDrop, emitScoopWake } from '../effects/spray-effects.js';
import { predictCrateLanding } from './air-drop.js';
import { THEME, panel, text, fitText, bar } from '../hud/hud-theme.js';
import { formatClock } from '../core/units.js';

const SCOOP_RATE = 0.22; // share of the tank per second while skimming
const SCOOP_MAX_AGL = 3.2;
const SCOOP_MIN_SPEED = 26;
const SLOSH_GRIP = 0.3;
const WIND = { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } };

export function createWaterBombingRule(mission, ctx) {
  const rule = createRuleBase(mission, 'WATER BOMBING');
  const params = mission.params;
  const tankKg = ctx.state.spec.waterTank || params.tankKg || 600;
  const fires = params.fires(ctx.world).map((f) => {
    const y = ctx.world.heightAt(f.x, f.z);
    return Object.assign(createFire(f.x, y, f.z, f.radius || 14), { name: f.name });
  });
  rule.fires = fires;
  rule.tank = params.startFull ? 1 : 0;
  rule.drops = 0;
  rule.out = 0;
  rule.scooping = false;
  rule.prediction = { x: 0, y: 0, z: 0 };
  rule.dumping = 0;
  const netGrip = ctx.state.cargo.grip;
  const dryMass = ctx.state.cargo.mass;
  let wasFull = rule.tank >= 0.99;

  function nearestFire(x, z) {
    let best = null;
    let bestD = Infinity;
    for (const f of fires) {
      if (f.out) continue;
      const d = Math.hypot(f.x - x, f.z - z);
      if (d < bestD) {
        bestD = d;
        best = f;
      }
    }
    return { fire: best, distance: bestD };
  }

  function applyTank(state) {
    // The water rides with the freight: mass adds, and while there is water the grip is the tank's.
    state.cargo.mass = dryMass + rule.tank * tankKg;
    state.cargo.grip = rule.tank > 0.05 ? Math.min(netGrip, SLOSH_GRIP) : netGrip;
  }

  rule.update = function update(c) {
    rule.elapsed += c.dt;
    const s = c.state;
    const overWater = c.world.waterLevel > -1e8 && c.world.surfaceAt(s.pos.x, s.pos.z).kind === 'water';
    const skimHeight = s.pos.y - Math.max(c.world.waterLevel, c.world.heightAt(s.pos.x, s.pos.z));
    rule.scooping = overWater && skimHeight < SCOOP_MAX_AGL + s.spec.gearHeight && s.airspeed > SCOOP_MIN_SPEED && rule.tank < 1 && !s.onGround;
    if (rule.scooping) {
      rule.tank = Math.min(1, rule.tank + SCOOP_RATE * c.dt);
      emitScoopWake(c.stage.smoke, c.stage.rng, s.pos, s.vel, c.world.waterLevel, 3);
      c.radio.event('scooping');
    }
    if (rule.tank >= 0.99 && !wasFull) c.radio.event('tankFull');
    wasFull = rule.tank >= 0.99;
    predictCrateLanding(s, c.env, c.wind, rule.prediction);
    if (c.controls.action && rule.tank > 0.2 && rule.dumping <= 0 && !s.onGround) {
      const share = rule.tank;
      rule.tank = 0;
      rule.dumping = 1.2;
      rule.drops += 1;
      const { fire, distance } = nearestFire(rule.prediction.x, rule.prediction.z);
      if (fire && distance < fire.radius * 3) {
        const amount = share * Math.max(0.2, 1 - distance / (fire.radius * 3)) * 1.1;
        douseFire(fire, amount, c.stage.smoke, c.stage.rng);
        const earned = rule.addScore(Math.round(120 * amount), 'Water on fires');
        rule.note('fireHits');
        if (fire.intensity <= 0.05) {
          fire.out = true;
          rule.out += 1;
          rule.addScore(100, 'Fires out');
          rule.note('firesOut');
          c.radio.event('fireOut');
        } else {
          c.radio.event('fireHit');
        }
        c.stage.popups.push(`+${earned}`, fire.out ? 'FIRE OUT' : `FIRE ${Math.round(fire.intensity * 100)}%`, { x: fire.x, y: fire.y + 20, z: fire.z }, 'gold');
      } else {
        c.radio.event('dropWide');
        c.stage.popups.push('WIDE', 'WATER ON ROCK', { x: rule.prediction.x, y: rule.prediction.y + 10, z: rule.prediction.z }, 'bad');
      }
      if (rule.out >= fires.length) {
        rule.addScore(Math.max(0, Math.round(((params.parTime || 240) - rule.elapsed) * 2)), 'Time under par');
        rule.finish(true, `ALL ${fires.length} FIRES OUT`);
      }
    }
    if (rule.dumping > 0) {
      rule.dumping -= c.dt;
      emitWaterDrop(c.stage.smoke, c.stage.rng, s.pos, s.vel, 14);
    }
    applyTank(s);
    c.wind.drift(WIND);
    for (const f of fires) emitFire(f, c.stage.flames, c.stage.smoke, c.stage.rng, c.dt, WIND.x, WIND.z);
    c.stage.markers.set([{ x: rule.prediction.x, y: rule.prediction.y, z: rule.prediction.z, radius: 8, color: 0x58e1ff, beam: 0, hidden: rule.tank < 0.2 }], c.time);
  };

  rule.panel = function panel_() {
    return {
      counterLabel: 'FIRES OUT',
      done: rule.out,
      total: fires.length,
      dots: fires.map((f) => (f.out ? 'hit' : f.intensity < 1 ? 'next' : 'todo')),
      lines: [`TANK ${Math.round(rule.tank * 100)}%   DROPS ${rule.drops}   ${formatClock(rule.elapsed)}`],
      tag: rule.scooping ? 'SCOOPING' : rule.tank > 0.2 ? 'WATER ABOARD' : '',
    };
  };

  rule.target = function target(state) {
    if (rule.tank < 0.2 && params.scoopPoint) return Object.assign({ name: 'SCOOP RUN' }, params.scoopPoint, { y: ctx.world.waterLevel + 3 });
    const { fire } = nearestFire(state.pos.x, state.pos.z);
    const f = fire || fires[0];
    return { x: f.x, y: f.y + 30, z: f.z, name: f.name || 'FIRE' };
  };

  rule.callout = function callout(state) {
    if (rule.out >= fires.length) return { text: 'ALL FIRES OUT', tone: 'good' };
    if (rule.scooping) return { text: `SCOOPING ${Math.round(rule.tank * 100)}%: HOLD IT LOW`, tone: 'good' };
    if (rule.tank < 0.2) return { text: state.spec.floats ? 'TANK EMPTY: SKIM THE WATER BELOW 10 FT TO SCOOP' : 'TANK EMPTY: SKIM BELOW 10 FT, WHEELS CLEAR OF THE WATER', tone: 'warn' };
    const { fire } = nearestFire(state.pos.x, state.pos.z);
    if (!fire) return null;
    const miss = Math.hypot(rule.prediction.x - fire.x, rule.prediction.z - fire.z);
    if (miss < fire.radius * 1.5) return { text: `DROP NOW: ${Math.round(miss)} M FROM THE FIRE`, tone: 'good' };
    const turn = bearingError(state, fire.x, fire.z);
    if (Math.abs(turn) > 12) return { text: `TURN ${turn > 0 ? 'RIGHT' : 'LEFT'} ${Math.round(Math.abs(turn))} FOR ${fire.name || 'THE FIRE'}`, tone: 'warn' };
    return { text: `WATER WOULD LAND ${Math.round(miss)} M OFF`, tone: 'warn' };
  };

  rule.marks = function marks() {
    return fires.map((f) => ({ x: f.x, z: f.z, kind: 'fire', done: f.out, next: !f.out }));
  };

  // Own HUD element: the tank gauge with its mass, and the slosh warning.
  rule.drawHud = function drawHud(g, rect, state) {
    panel(g, rect.x, rect.y, rect.w, rect.h, null, THEME.cyan);
    text(g, 'TANK', rect.x + 10, rect.y + 17, 11, THEME.cyan);
    text(g, `${Math.round(rule.tank * tankKg)} / ${tankKg} KG`, rect.x + 10, rect.y + 33, 12.5, THEME.text);
    bar(g, rect.x + 130, rect.y + 14, 150, 14, rule.tank, THEME.cyan, 'rgba(255,255,255,0.12)');
    fitText(g, rule.tank > 0.05 ? `SLOSHES PAST ${Math.round((Math.asin(SLOSH_GRIP) * 180) / Math.PI)} DEG BANK` : 'NET HOLDS THE FREIGHT', rect.x + 292, rect.y + 25, rect.w - 300, 12.5, rule.tank > 0.05 ? THEME.amber : THEME.good);
  };

  rule.dispose = function dispose() {
    ctx.state.cargo.grip = netGrip;
  };
  return rule;
}
