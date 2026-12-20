// Photo survey: fly survey legs over waypoints holding a set heading and altitude. Each frame is
// taken as you pass a waypoint; it is sharp if heading, altitude and bank are inside the
// tolerance box, and its score falls with the error. A shifted load pulls the aircraft off
// heading, so the leg is a test of flying the CG back before the frame.

import { createRuleBase, bearingError } from './rule-base.js';
import { THEME, panel, text, fitText } from '../hud/hud-theme.js';
import { toFeet, formatClock } from '../core/units.js';

const FRAME_POINTS = 140;

export function createPhotoSurveyRule(mission, ctx) {
  const rule = createRuleBase(mission, 'PHOTO SURVEY');
  const params = mission.params;
  const tolHeading = params.headingTolerance || 8;
  const tolAlt = params.altitudeTolerance || 25;
  const tolBank = params.bankTolerance || 10;
  const points = params.waypoints(ctx.world).map((p) => Object.assign({ done: false, sharp: false }, p));
  rule.points = points;
  rule.current = 0;
  rule.sharp = 0;

  // The camera line is a track over the ground, so in a crosswind you crab: the box judges the
  // ground track, not where the nose points.
  function errors(state, p) {
    const track = state.groundSpeed > 5 ? (Math.atan2(state.vel.x, -state.vel.z) * 180) / Math.PI : state.heading;
    let dh = (track - p.heading) % 360;
    if (dh > 180) dh -= 360;
    if (dh < -180) dh += 360;
    return { heading: dh, alt: state.pos.y - p.altitude, bank: (state.bank * 180) / Math.PI };
  }

  rule.update = function update(c) {
    rule.elapsed += c.dt;
    const s = c.state;
    if (rule.current >= points.length) return;
    const p = points[rule.current];
    const d = Math.hypot(s.pos.x - p.x, s.pos.z - p.z);
    if (d < (params.radius || 70)) {
      const e = errors(s, p);
      const inBox = Math.abs(e.heading) <= tolHeading && Math.abs(e.alt) <= tolAlt && Math.abs(e.bank) <= tolBank;
      const quality = Math.max(0, 1 - (Math.abs(e.heading) / tolHeading + Math.abs(e.alt) / tolAlt + Math.abs(e.bank) / tolBank) / 3);
      p.done = true;
      if (inBox) {
        p.sharp = true;
        rule.sharp += 1;
        const earned = rule.addScore(Math.round(FRAME_POINTS * (0.5 + 0.5 * quality)), 'Sharp frames');
        rule.note('sharpFrames');
        c.radio.event('photoGood');
        c.stage.popups.push(`+${earned}`, `FRAME ${rule.current + 1} SHARP`, { x: p.x, y: s.pos.y + 8, z: p.z }, 'gold');
      } else {
        rule.addScore(10, 'Blurred frames');
        c.radio.event('photoBad');
        const worst = Math.abs(e.heading) / tolHeading > Math.abs(e.alt) / tolAlt ? `HDG ${Math.round(e.heading)}\u00b0 OFF` : `${Math.round(toFeet(e.alt))} FT OFF`;
        c.stage.popups.push('BLURRED', worst, { x: p.x, y: s.pos.y + 8, z: p.z }, 'bad');
      }
      rule.current += 1;
      if (rule.current >= points.length) {
        if (rule.sharp === points.length) rule.addScore(150, 'Full survey sharp');
        rule.finish(rule.sharp >= Math.ceil(points.length / 2), `${rule.sharp} OF ${points.length} FRAMES SHARP`);
      }
    }
    c.stage.markers.set(points.map((q, i) => ({ x: q.x, y: ctx.world.heightAt(q.x, q.z), z: q.z, radius: 20, color: q.done ? (q.sharp ? 0x4ef08a : 0xff5a4f) : i === rule.current ? 0xffd23c : 0xb58cff, beam: q.done ? 0 : 120 })), c.time);
  };

  rule.panel = function panel_() {
    return {
      counterLabel: 'FRAME',
      done: Math.min(rule.current + 1, points.length),
      total: points.length,
      dots: points.map((p, i) => (p.done ? (p.sharp ? 'hit' : 'miss') : i === rule.current ? 'next' : 'todo')),
      lines: [`BOX \u00b1${tolHeading}\u00b0 TRACK  \u00b1${Math.round(toFeet(tolAlt))} FT  \u00b1${tolBank}\u00b0 BANK   ${formatClock(rule.elapsed)}`],
      tag: rule.sharp ? `${rule.sharp} SHARP` : '',
    };
  };

  rule.target = function target() {
    const p = points[Math.min(rule.current, points.length - 1)];
    return { x: p.x, y: p.altitude, z: p.z, name: `FRAME ${Math.min(rule.current + 1, points.length)}` };
  };

  rule.callout = function callout(state) {
    if (rule.current >= points.length) return { text: 'SURVEY COMPLETE', tone: 'good' };
    const p = points[rule.current];
    const d = Math.hypot(state.pos.x - p.x, state.pos.z - p.z);
    const e = errors(state, p);
    if (d > 900) {
      const turn = bearingError(state, p.x, p.z);
      return { text: `SET UP: ${Math.round(Math.abs(turn))}\u00b0 ${turn > 0 ? 'RIGHT' : 'LEFT'}, THEN TRACK ${Math.round(p.heading)} AT ${Math.round(toFeet(p.altitude))} FT`, tone: 'warn' };
    }
    if (Math.abs(e.alt) > tolAlt) return { text: `${e.alt > 0 ? 'DESCEND' : 'CLIMB'} ${Math.round(toFeet(Math.abs(e.alt)))} FT FOR THE FRAME`, tone: 'warn' };
    if (Math.abs(e.heading) > tolHeading) return { text: `TRACK ${Math.round(p.heading)}: ${Math.round(Math.abs(e.heading))}\u00b0 OFF, CRAB INTO THE WIND`, tone: 'warn' };
    if (Math.abs(e.bank) > tolBank) return { text: 'WINGS LEVEL FOR THE FRAME', tone: 'warn' };
    return { text: `IN THE BOX \u00b7 FRAME IN ${Math.round(d)} M`, tone: 'good' };
  };

  rule.marks = function marks() {
    return points.map((p, i) => ({ x: p.x, z: p.z, kind: 'zone', done: p.done, next: i === rule.current }));
  };

  // Own HUD element: the tolerance box, a dot at the current heading / altitude error.
  rule.drawHud = function drawHud(g, rect, state) {
    panel(g, rect.x, rect.y, rect.w, rect.h, null, '#b58cff');
    const p = points[Math.min(rule.current, points.length - 1)];
    const e = errors(state, p);
    text(g, 'SURVEY BOX', rect.x + 10, rect.y + 17, 11, '#b58cff');
    text(g, `TRACK ${Math.round(p.heading)} \u00b7 ${Math.round(toFeet(p.altitude))} FT`, rect.x + 10, rect.y + 33, 12.5, THEME.text);
    const bx = rect.x + 200;
    const bw = 120;
    const by = rect.y + 5;
    const bh = rect.h - 10;
    g.strokeStyle = THEME.good;
    g.lineWidth = 1.5;
    g.strokeRect(bx + bw / 4, by + bh / 4, bw / 2, bh / 2);
    const dx = Math.max(-1, Math.min(1, e.heading / (tolHeading * 2)));
    const dy = Math.max(-1, Math.min(1, e.alt / (tolAlt * 2)));
    g.fillStyle = Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 ? THEME.good : THEME.amber;
    g.beginPath();
    g.arc(bx + bw / 2 + dx * bw / 2, by + bh / 2 - dy * bh / 2, 4, 0, Math.PI * 2);
    g.fill();
    fitText(g, `${Math.round(e.heading)}\u00b0  ${Math.round(toFeet(e.alt))} FT  BANK ${Math.round(e.bank)}\u00b0`, bx + bw + 10, rect.y + 25, rect.w - bw - 220, 12.5, THEME.text);
  };
  return rule;
}
