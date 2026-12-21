// Starts every sortie in the headless browser, renders one frame (so every rule's panel, callout,
// target and own HUD element are drawn) and flies 400 steps hands-off with the wings held level.
// Prints a line per sortie: start height above ground, what happened, and any error.
//   node tools/mission-check.mjs [steps] [--all-airframes]

import { startSession } from './browser-driver.mjs';

const steps = Number(process.argv[2]) || 400;
const all = process.argv.includes('--all-airframes');
const session = await startSession({ port: 8143, debugPort: 9343 });
let failures = 0;
try {
  await session.open('');
  await session.waitFor('window.__slipload && window.__slipload.flow && window.__slipload.flow.screens.current === "title"', 120000);
  const flights = JSON.parse(await session.evaluate(`import('./src/aircraft/airframe-hangar.js').then(({ AIRFRAMES }) => {
    window.__slipload.app.stop();
    const missions = [...window.__slipload.MISSIONS].sort((a, b) => a.region.localeCompare(b.region));
    return JSON.stringify(missions.flatMap(m => (${all} ? AIRFRAMES : [{ id: m.airframe }])
      .map(frame => [m.id, frame.id])));
  })`));
  for (const [id, frame] of flights) {
    const line = await session.evaluate(`(() => {
      try {
        const app = window.__slipload.app;
        app.startSortie(${JSON.stringify(id)}, { airframeId: ${JSON.stringify(frame)} });
        app.setPaused(true);
        const s = app.session;
        // In matrix mode exercise the same model, camera and HUD without waiting
        // for two software GPU draws on every airframe.
        const draw = () => {
          if (!${all}) return app.renderFrame(1 / 60);
          s.frame(1 / 60);
          app.hud.draw(s.view);
          const cases = s.aircraft.parts.bay?.cases;
          if (cases && (cases.count !== s.state.cargo.crates ||
              (cases.count && Math.abs(cases.instanceMatrix.array[12] - s.state.cargo.side) > 1e-5)))
            throw new Error('Rendered crate count or position disagrees with load');
        };
        draw();
        const agl0 = Math.round(s.state.pos.y - s.state.spec.gearHeight - Math.max(
          s.env.heightAt(s.state.pos.x, s.state.pos.z), s.env.waterLevel ?? -Infinity));
        let nan = false;
        for (let i = 0; i < ${steps} && !s.result; i++) {
          s.controls.roll = -s.state.bank * 1.5;
          // A fixed trim input on the heavier twins can sink through the
          // opening low passes. Fly a shallow climb with the actual stick.
          if (${all}) {
            s.controls.throttleSet = 1;
            s.controls.pitch = Math.max(-1, Math.min(1, (3 - s.state.verticalSpeed) * 0.11));
          } else s.controls.pitch = s.state.onGround ? 0 : 0.05;
          s.step();
          if (!Number.isFinite(s.state.pos.x + s.state.pos.y + s.state.pos.z)) { nan = true; break; }
        }
        draw();
        const t = s.rule.target(s.state);
        return JSON.stringify({ id: ${JSON.stringify(id)}, type: s.mission.type, airframe: s.state.spec.id, agl0, agl: Math.round(s.state.agl), kt: Math.round(s.state.airspeed * 1.944), nan,
          crashed: s.state.crashed ? s.state.crashed.cause : null, finished: s.rule.finished ? s.rule.finished.reason : null,
          target: t ? t.name + ' ' + Math.round(Math.hypot(t.x - s.state.pos.x, t.z - s.state.pos.z)) + 'm' : null,
          callout: (s.rule.callout(s.state) || {}).text || '', steps: s.steps, calls: ${all} ? undefined : app.debug.calls });
      } catch (err) {
        return JSON.stringify({ id: ${JSON.stringify(id)}, error: String(err && err.stack || err).slice(0, 300) });
      }
    })()`);
    const r = JSON.parse(line);
    const bad = r.error || r.nan || r.airframe !== frame || r.crashed || r.steps !== steps;
    if (bad) failures++;
    console.log(`${bad ? 'FAIL' : 'ok  '} ${line}`);
  }
  console.log(`Ran ${flights.length} combinations, ${failures} failed`);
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
