// Flies chosen sorties with the autopilot aimed at each rule's own target (height included) and
// presses SPACE whenever the rule's callout says to drop, to prove each rule's scoring path:
// scoops, fires, rafts, frames, checkpoints, glide. Prints score, ledger and how it ended.
//   node tools/rule-check.mjs headland-fires reef-rescue ...

import { startSession } from './browser-driver.mjs';

const ids = process.argv.slice(2);
const steps = 4200;
const session = await startSession({ port: 8145, debugPort: 9345 });
try {
  await session.open('');
  await session.waitFor('window.__slipload && window.__slipload.flow && window.__slipload.flow.screens.current === "title"', 120000);
  for (const id of ids) {
    const line = await session.evaluate(`(async () => {
      const { createAutopilot } = await import('/src/flight/autopilot.js');
      const app = window.__slipload.app;
      window.__slipload.flow.fly(${JSON.stringify(id)});
      app.setPaused(true);
      const s = app.session;
      const pilot = createAutopilot({ cruiseSpeed: 44, maxBank: 0.5, minAgl: 2 });
      const log = [];
      for (let i = 0; i < ${steps} && !s.result; i++) {
        const t = s.rule.target(s.state);
        const call = (s.rule.callout(s.state) || {}).text || '';
        if (t) pilot.steer(s.state, { x: t.x, y: t.y, z: t.z, speed: 44 }, s.controls, 1 / 60, s.world);
        if (/^DROP/.test(call)) s.controls.action = true;
        if (s.decisions.active && s.decisions.active.remaining < s.decisions.active.seconds - 2) s.decide(1);
        s.step();
        s.controls.action = false;
        if (i % 600 === 0) log.push(i + ':' + Math.round(s.state.agl) + 'm/' + s.rule.score + '/' + call.slice(0, 28));
      }
      return JSON.stringify({ id: ${JSON.stringify(id)}, steps: s.steps, score: s.rule.score, finished: s.rule.finished, crashed: s.state.crashed ? s.state.crashed.cause : null,
        ledger: s.rule.ledger.map((r) => r.label + ' ' + r.points), events: s.rule.events, tank: s.rule.tank, log });
    })()`);
    console.log(line);
  }
  for (const e of session.errors()) console.log(`console ${e.type}: ${e.text.slice(0, 300)}`);
} catch (err) {
  console.error(`rule-check failed: ${err.message}`);
  process.exitCode = 1;
} finally {
  await session.close();
}
