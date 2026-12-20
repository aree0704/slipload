// Sea rescue: swimmers are somewhere in a search area and cannot be seen until you are within
// flare range (they fire a flare when they hear you). Drop a raft (SPACE) close enough for them
// to swim to it. The rafts ride in the back like the crates and slide like them; every raft out
// lightens and re-balances the aircraft. Score by distance of each raft and by search time.

import { createRuleBase, bearingError } from './rule-base.js';
import { predictCrateLanding } from './air-drop.js';
import { unloadCrates } from '../flight/cargo-shift.js';
import { emitSplash } from '../effects/spray-effects.js';
import { THEME, panel, text, fitText } from '../hud/hud-theme.js';
import { formatClock } from '../core/units.js';

const FLARE_RANGE = 900;
const REACH = 40; // metres a swimmer can swim to a raft

export function createSeaRescueRule(mission, ctx) {
  const rule = createRuleBase(mission, 'SEA RESCUE');
  const params = mission.params;
  const swimmers = params.swimmers(ctx.world).map((w) => Object.assign({ seen: false, saved: false, flare: 0, y: ctx.world.waterLevel }, w));
  rule.swimmers = swimmers;
  rule.saved = 0;
  rule.drops = 0;
  rule.prediction = { x: 0, y: 0, z: 0 };
  let cooldown = 0;

  function focus(state) {
    let best = null;
    let bestD = Infinity;
    for (const w of swimmers) {
      if (w.saved || !w.seen) continue;
      const d = Math.hypot(w.x - state.pos.x, w.z - state.pos.z);
      if (d < bestD) {
        bestD = d;
        best = w;
      }
    }
    return best;
  }

  rule.update = function update(c) {
    rule.elapsed += c.dt;
    cooldown -= c.dt;
    const s = c.state;
    for (const w of swimmers) {
      if (!w.seen && Math.hypot(w.x - s.pos.x, w.z - s.pos.z) < FLARE_RANGE) {
        w.seen = true;
        w.flare = 6;
        rule.note('swimmersFound');
        c.radio.event('swimmerSeen');
        c.stage.popups.push('FLARE', w.name || 'SWIMMER', { x: w.x, y: w.y + 40, z: w.z }, 'gold');
      }
      if (w.flare > 0) {
        w.flare -= c.dt;
        // A red flare climbing on a thin light trail.
        emitSplash(c.stage.flames, c.stage.rng, w.x, w.y + 30 * (1 - w.flare / 6) * 3, w.z, 0.15);
      }
      if (w.seen && !w.saved && c.stage.rng() < c.dt * 6) emitSplash(c.stage.smoke, c.stage.rng, w.x, w.y, w.z, 0.12);
    }
    predictCrateLanding(s, c.env, c.wind, rule.prediction);
    const target = focus(s);
    if (c.controls.action && cooldown <= 0 && s.cargo.crates > 0 && !s.onGround) {
      cooldown = 0.8;
      unloadCrates(s.cargo, 1);
      rule.drops += 1;
      const aim = target;
      c.stage.drops.drop('raft', s.pos, s.vel, (o) => {
        emitSplash(c.stage.smoke, c.stage.rng, o.x, c.world.waterLevel, o.z, 0.8);
        let best = null;
        let bestD = Infinity;
        for (const w of swimmers) {
          if (w.saved || !w.seen) continue;
          const d = Math.hypot(w.x - o.x, w.z - o.z);
          if (d < bestD) {
            bestD = d;
            best = w;
          }
        }
        if (best && bestD < REACH) {
          best.saved = true;
          rule.saved += 1;
          const earned = rule.addScore(Math.round(200 * (1 - (bestD / REACH) * 0.6)), 'Rafts to swimmers');
          rule.note('rafts');
          c.radio.event('raftGood');
          c.stage.popups.push(`+${earned}`, `RAFT ${Math.round(bestD)} M AWAY`, { x: o.x, y: o.y + 10, z: o.z }, 'gold');
        } else {
          c.radio.event('raftWide');
          c.stage.popups.push('TOO FAR', aim ? `${Math.round(bestD)} M TO SWIM` : 'NOBODY THERE', { x: o.x, y: o.y + 10, z: o.z }, 'bad');
        }
        if (rule.saved >= swimmers.length) {
          rule.addScore(Math.max(0, Math.round(((params.parTime || 240) - rule.elapsed) * 2)), 'Search time under par');
          rule.finish(true, `ALL ${swimmers.length} SWIMMERS SAFE`);
        }
      });
    }
    if (s.cargo.crates <= 0 && !rule.finished && c.stage.drops.objects.every((o) => o.landed)) {
      rule.finish(rule.saved > 0, `OUT OF RAFTS: ${rule.saved} OF ${swimmers.length} SAFE`);
    }
    const marks = swimmers.filter((w) => w.seen).map((w) => ({ x: w.x, y: w.y, z: w.z, radius: REACH * 0.5, color: w.saved ? 0x4ef08a : 0xff5a4f, beam: w.saved ? 0 : 60 }));
    marks.push({ x: rule.prediction.x, y: rule.prediction.y, z: rule.prediction.z, radius: 6, color: 0x58e1ff, beam: 0 });
    c.stage.markers.set(marks, c.time);
  };

  rule.panel = function panel_() {
    const seen = swimmers.filter((w) => w.seen).length;
    return {
      counterLabel: 'SWIMMERS',
      done: rule.saved,
      total: swimmers.length,
      dots: swimmers.map((w) => (w.saved ? 'hit' : w.seen ? 'next' : 'todo')),
      lines: [`FOUND ${seen}   RAFTS ABOARD ${ctx.state.cargo.crates}   ${formatClock(rule.elapsed)}`],
      tag: seen > rule.saved ? 'FLARE SEEN' : '',
    };
  };

  rule.target = function target(state) {
    const w = focus(state);
    if (w) return { x: w.x, y: w.y + 20, z: w.z, name: w.name || 'SWIMMER' };
    const area = params.searchArea;
    return { x: area.x, y: ctx.world.waterLevel + 60, z: area.z, name: 'SEARCH AREA' };
  };

  rule.callout = function callout(state) {
    if (rule.saved >= swimmers.length) return { text: 'ALL SWIMMERS SAFE', tone: 'good' };
    const w = focus(state);
    if (!w) return { text: `SEARCH: SWIMMERS FIRE A FLARE WITHIN ${FLARE_RANGE} M`, tone: 'warn' };
    const miss = Math.hypot(rule.prediction.x - w.x, rule.prediction.z - w.z);
    if (miss < REACH) return { text: `DROP RAFT NOW: ${Math.round(miss)} M FROM SWIMMER`, tone: 'good' };
    const turn = bearingError(state, w.x, w.z);
    if (Math.abs(turn) > 12) return { text: `TURN ${turn > 0 ? 'RIGHT' : 'LEFT'} ${Math.round(Math.abs(turn))} FOR THE SWIMMER`, tone: 'warn' };
    return { text: `RAFT WOULD LAND ${Math.round(miss)} M OFF`, tone: 'warn' };
  };

  rule.marks = function marks() {
    return swimmers.filter((w) => w.seen).map((w) => ({ x: w.x, z: w.z, kind: 'swimmer', done: w.saved, next: !w.saved }));
  };

  // Own HUD element: search state, swim reach and raft drift.
  rule.drawHud = function drawHud(g, rect, state) {
    panel(g, rect.x, rect.y, rect.w, rect.h, null, THEME.bad);
    const w = focus(state);
    text(g, 'SEARCH & RESCUE', rect.x + 10, rect.y + 17, 11, THEME.bad);
    text(g, w ? `SWIMMER ${Math.round(Math.hypot(w.x - state.pos.x, w.z - state.pos.z))} M` : 'LISTENING FOR FLARES', rect.x + 10, rect.y + 33, 12.5, THEME.text);
    const miss = w ? Math.hypot(rule.prediction.x - w.x, rule.prediction.z - w.z) : 0;
    fitText(g, w ? `RAFT LANDS ${Math.round(miss)} M FROM THEM \u00b7 REACH ${REACH} M` : `FLARE RANGE ${FLARE_RANGE} M`, rect.x + 210, rect.y + 25, rect.w - 220, 13, w && miss < REACH ? THEME.good : THEME.amber);
  };
  return rule;
}
