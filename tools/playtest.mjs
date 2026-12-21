// Scripted play-test in the headless browser: opens the real game (no shot mode), walks title ->
// board with key presses, then plays three mission types by stepping the real rules (a ring
// course flown by hand, an air drop with crate releases, an approach flown to touchdown by the
// cockpit scene's autopilot) and one deliberate crash. Checks for NaN, results with a reason, the
// debrief screen, and console errors.
//   node tools/playtest.mjs

import { startSession } from './browser-driver.mjs';

const session = await startSession({ port: 8141, debugPort: 9341 });
let failures = 0;
function check(label, ok, detail) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? `  (${detail})` : ''}`);
  if (!ok) failures++;
}

// In-page helper: steps the current sortie n times with a driver function, then reports.
const STEP_HELPER = `
window.__play = function (n, drive) {
  const app = window.__slipload.app;
  const s = app.session;
  let nan = false;
  for (let i = 0; i < n && !s.result; i++) {
    if (drive) drive(s, i);
    s.step();
    s.controls.flapsDown = s.controls.flapsUp = s.controls.gearToggle = s.controls.action = false;
    const p = s.state.pos;
    if (!Number.isFinite(p.x + p.y + p.z + s.state.airspeed)) { nan = true; break; }
  }
  return { nan, steps: s.steps, alt: Math.round(s.state.pos.y), kt: Math.round(s.state.airspeed * 1.944), score: s.rule.score,
    finished: s.rule.finished ? s.rule.finished.reason : null, result: s.result ? { success: s.result.success, reason: s.result.reason, score: s.result.score, medal: s.result.medal, landing: s.result.landing ? s.result.landing.grade : null } : null,
    cargo: Number(s.state.cargo.side.toFixed(2)), drops: s.rule.drops || 0 };
};
window.__finish = function () {
  const app = window.__slipload.app;
  const s = app.session;
  if (s.result) app.handlers.result(s.result, s);
  return window.__slipload.flow.screens.current;
};
true;`;

try {
  await session.open('');
  await session.waitFor('window.__slipload && window.__slipload.flow && window.__slipload.flow.screens.current === "title"', 120000);
  check('title screen opens', true);
  const title = await session.evaluate('document.title');
  check('document title is the full title', title.startsWith('SLIPLOAD:'), title.slice(0, 60));

  await session.evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter' })); true`);
  await session.waitFor('window.__slipload.flow.screens.current === "board"', 60000);
  check('ENTER opens the mission board', true);
  const sorties = await session.evaluate('document.querySelectorAll(".sortie").length');
  check('board lists every sortie', sorties === (await session.evaluate('window.__slipload.MISSIONS.length')), `${sorties} cards`);

  await session.evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter' })); true`);
  await session.waitFor('!!window.__slipload.app.session && window.__slipload.flow.screens.current === null', 120000);
  check('ENTER on the board starts sortie 1', true);
  await session.evaluate('window.__slipload.app.setPaused(true); true');
  await session.evaluate(STEP_HELPER);

  // 1. Ring course by hand: a hard bank to make the freight slide.
  const ring = await session.evaluate(`window.__play(200, (s, i) => { s.controls.roll = i < 150 ? 0.8 : 0; s.controls.pitch = 0.15; })`);
  check('ring course: 200 steps, no NaN', !ring.nan, JSON.stringify(ring));
  check('ring course: hard bank shifts the load', Math.abs(ring.cargo) > 0.2, `side ${ring.cargo}`);

  const bay = await session.evaluate(`(async () => {
    const { app } = window.__slipload;
    const { panelRects } = await import('./src/hud/hud-layout.js');
    const s = app.session;
    const cases = s.aircraft.parts.bay.cases;
    s.frame(1/60);
    const before = cases.count;
    const side = cases.instanceMatrix.array[12];
    const tilt = cases.instanceMatrix.array[1];
    const rect = panelRects(innerWidth, innerHeight, false, true).decision;
    app.setPaused(false);
    document.getElementById('view').dispatchEvent(new MouseEvent('mousedown', {
      button: 0, clientX: rect.x + rect.w/2, clientY: rect.y + rect.h*0.45
    }));
    app.setPaused(true);
    s.step();
    s.frame(1/60);
    return { before, side, tilt, after: cases.count, actual: s.state.cargo.crates,
      choice: s.decisions.last?.choice, stick: app.mouse.stick.active,
      recentered: Math.abs(cases.instanceMatrix.array[12]) < Math.abs(side) };
  })()`);
  check('Dunlin bay shifts and tilts with the load', Math.abs(bay.side - ring.cargo) < 0.01 && Math.abs(bay.tilt) > 0.01, JSON.stringify(bay));
  check('click jettisons two cases and recentres the rack without grabbing the stick',
    bay.choice === 0 && !bay.stick && bay.recentered && bay.before - bay.after === 2 && bay.after === bay.actual);

  // 2. Deliberate crash: full nose-down.
  const crash = await session.evaluate(`window.__play(2400, (s) => { s.controls.pitch = -1; s.controls.roll = 0; })`);
  check('crash: sortie ends with a stated cause', !!crash.result && !crash.result.success && crash.result.reason.length > 4, crash.result ? crash.result.reason : 'no result');
  const screen = await session.evaluate('window.__finish()');
  check('crash: debrief screen shown', screen === 'debrief');
  const debriefText = await session.evaluate('document.querySelector(".debrief-reason") ? document.querySelector(".debrief-reason").textContent : ""');
  check('debrief states what happened', debriefText.length > 4, debriefText);

  // 3. Air drop: release a crate every 3 seconds while flying straight.
  await session.evaluate(`window.__slipload.flow.fly(window.__slipload.MISSIONS[1].id); window.__slipload.app.setPaused(true); true`);
  const drop = await session.evaluate(`window.__play(900, (s, i) => { s.controls.roll = 0; s.controls.pitch = 0.05; if (i % 180 === 60) s.controls.action = true; })`);
  check('air drop: crates released, no NaN', !drop.nan && drop.drops >= 3, JSON.stringify(drop));

  const divert = await session.evaluate(`(async () => {
    const { buildDivertDecision } = await import('./src/decisions/divert-decision.js');
    const { AIRFRAMES } = await import('./src/aircraft/airframe-hangar.js');
    const { ctx, world, state, decisions } = window.__slipload.app.session;
    const water = world.strips.find(strip => strip.water);
    const destinations = AIRFRAMES.map(spec => {
      const trial = { ...ctx, state: { ...state, spec, pos: water }, rule: { note() {} }, radio: { say() {} } };
      buildDivertDecision(trial, 'fuel').options[0].apply(trial);
      return [spec.id, trial.rule.divertStrip.id, !!trial.rule.divertStrip.water === !!spec.floats];
    });
    decisions.clear();
    decisions.raise(buildDivertDecision(ctx, 'fuel'));
    const record = decisions.update(decisions.active.seconds, ctx);
    return { destinations, defaulted: record.byDefault && record.choice === 1 && ctx.rule.finishBonus > 0 };
  })()`);
  check('coast diversion respects landing gear', divert.destinations.every(row => row[2]), JSON.stringify(divert.destinations));
  check('countdown takes the marked press-on bonus', divert.defaulted);

  // 4. Approach and landing flown by the cockpit scene's autopilot, then brakes and idle.
  await session.evaluate(`window.__slipload.flow.fly(window.__slipload.MISSIONS[2].id); window.__slipload.app.setPaused(true); true`);
  const land = await session.evaluate(`(async () => {
    const { cockpitFinalScene } = await import('/src/shot-mode/scene-cockpit-final.js');
    const { createAutopilot } = await import('/src/flight/autopilot.js');
    const pilot = createAutopilot(cockpitFinalScene.autopilot);
    return window.__play(5400, (s, i) => {
      if (!s.state.onGround && s.state.agl > 4) cockpitFinalScene.drive(s, pilot, i, {});
      else { s.controls.pitch = 0.1; s.controls.roll = 0; s.controls.throttleSet = 0; s.controls.brake = s.state.onGround; }
    });
  })()`);
  check('landing: sortie finished on the strip', !!land.result, JSON.stringify(land));
  check('landing: touchdown scored', !!land.result && (!!land.result.landing || !land.result.success), land.result ? `grade ${land.result.landing} ${land.result.reason}` : '');
  const screen2 = await session.evaluate('window.__finish()');
  check('landing: debrief shown and career recorded', screen2 === 'debrief' && (await session.evaluate('window.__slipload.flow.career.data.flown')) >= 1);

  await session.evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter' })); window.__slipload.app.start(); true`);
  await session.waitFor('window.__slipload.flow.screens.current === "board"', 60000).catch(() => {});
  check('ENTER on the debrief returns to the board', (await session.evaluate('window.__slipload.flow.screens.current')) === 'board');

  const errors = session.errors();
  check('no console errors', errors.length === 0, errors.map((e) => e.text).join(' | ').slice(0, 400));
} catch (err) {
  console.error(`playtest failed: ${err.message}`);
  for (const m of session.messages.slice(-12)) console.error(`  ${m.type}: ${m.text}`);
  failures++;
} finally {
  await session.close();
}
console.log(failures ? `${failures} check(s) failed` : 'all checks passed');
process.exitCode = failures ? 1 : 0;
