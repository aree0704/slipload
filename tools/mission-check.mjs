// Starts every sortie in the headless browser, renders one frame (so every rule's panel, callout,
// target and own HUD element are drawn) and flies 400 steps hands-off with the wings held level.
// Prints a line per sortie: start height above ground, what happened, and any error.
//   node tools/mission-check.mjs [steps]

import { startSession } from './browser-driver.mjs';

const steps = Number(process.argv[2]) || 400;
const session = await startSession({ port: 8143, debugPort: 9343 });
let failures = 0;
try {
  await session.open('');
  await session.waitFor('window.__slipload && window.__slipload.flow && window.__slipload.flow.screens.current === "title"', 120000);
  const ids = await session.evaluate('JSON.stringify([...window.__slipload.MISSIONS].sort((a, b) => a.region.localeCompare(b.region)).map((m) => m.id))');
  for (const id of JSON.parse(ids)) {
    const line = await session.evaluate(`(() => {
      try {
        const app = window.__slipload.app;
        window.__slipload.flow.fly(${JSON.stringify(id)});
        app.setPaused(true);
        const s = app.session;
        app.renderFrame(1 / 60);
        const agl0 = Math.round(s.state.agl);
        let nan = false;
        for (let i = 0; i < ${steps} && !s.result; i++) {
          s.controls.roll = -s.state.bank * 1.5;
          s.controls.pitch = s.state.onGround ? 0 : 0.05;
          s.step();
          if (!Number.isFinite(s.state.pos.x + s.state.pos.y + s.state.pos.z)) { nan = true; break; }
        }
        app.renderFrame(1 / 60);
        const t = s.rule.target(s.state);
        return JSON.stringify({ id: ${JSON.stringify(id)}, type: s.mission.type, airframe: s.state.spec.id, agl0, agl: Math.round(s.state.agl), kt: Math.round(s.state.airspeed * 1.944), nan,
          crashed: s.state.crashed ? s.state.crashed.cause : null, finished: s.rule.finished ? s.rule.finished.reason : null,
          target: t ? t.name + ' ' + Math.round(Math.hypot(t.x - s.state.pos.x, t.z - s.state.pos.z)) + 'm' : null,
          callout: (s.rule.callout(s.state) || {}).text || '', calls: app.debug.calls });
      } catch (err) {
        return JSON.stringify({ id: ${JSON.stringify(id)}, error: String(err && err.stack || err).slice(0, 300) });
      }
    })()`);
    const r = JSON.parse(line);
    const bad = r.error || r.nan || (r.crashed && r.agl0 < 400);
    if (bad) failures++;
    console.log(`${bad ? 'FAIL' : 'ok  '} ${line}`);
  }
  for (const e of session.errors()) {
    console.log(`console ${e.type}: ${e.text.slice(0, 300)}`);
    failures++;
  }
} catch (err) {
  console.error(`mission-check failed: ${err.message}`);
  failures++;
} finally {
  await session.close();
}
process.exitCode = failures ? 1 : 0;
