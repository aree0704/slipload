// Reproducible screenshots: `?shot=<name>&seed=<n>` starts the named scene, flies the real rules
// forward with the autopilot for a fixed number of steps, draws the frame and signals ready.

import { createAutopilot } from '../flight/autopilot.js';
import { clearControlEvents } from '../flight/control-response.js';
import { SHOT_SCENES } from './shot-scenes.js';

export function shotRequest() {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('shot');
  if (!name) return null;
  return { name, seed: Number(params.get('seed')) || 1, steps: params.get('steps') ? Number(params.get('steps')) : null };
}

export function runShot(app, request, screens) {
  const scene = SHOT_SCENES[request.name] || SHOT_SCENES.cover;
  if (scene.screen) {
    // A menu scene: prepare the career the scene describes and show the screen.
    scene.prepare(app, screens, request.seed);
    screens.frame(0);
    app.renderFrame(1 / 60);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      window.__shotInfo = { shot: request.name, screen: scene.screen };
      window.__shotReady = true;
    }));
    return;
  }
  const session = app.startSortie(scene.missionId, { seed: request.seed, airframeId: scene.airframeId });
  if (scene.camera) session.rig.setMode(scene.camera);
  const pilot = createAutopilot(scene.autopilot);
  const steps = request.steps ?? scene.steps;
  const note = {};
  const trace = [];
  for (let i = 0; i < steps; i++) {
    scene.drive(session, pilot, i, note);
    session.step();
    clearControlEvents(session.controls);
    if (i % 30 === 0) {
      const s = session.state;
      const t = session.rule.target(s);
      trace.push(`${i} x${s.pos.x.toFixed(0)} y${s.pos.y.toFixed(0)} z${s.pos.z.toFixed(0)} h${s.heading.toFixed(0)} b${((s.bank * 180) / Math.PI).toFixed(0)} kt${(s.airspeed * 1.94).toFixed(0)} gate${session.rule.current} ${t ? `t${t.x.toFixed(0)},${t.y.toFixed(0)},${t.z.toFixed(0)}` : ''} sc${session.rule.score}`);
    }
    if (session.result) break;
  }
  window.__shotTrace = trace;
  session.rig.snap();
  // A few frames so the camera, particles and HUD settle on the final state.
  app.renderFrame(1 / 60);
  app.renderFrame(1 / 60);
  requestAnimationFrame(() => {
    app.renderFrame(1 / 60);
    window.__shotInfo = Object.assign(
      {
        shot: request.name,
        steps: session.steps,
        calls: app.debug.calls,
        triangles: app.debug.triangles,
        score: session.rule.score,
        decision: session.decisions.active ? session.decisions.active.id : session.decisions.last ? `chose ${session.decisions.last.choiceLabel}` : 'none',
        cargo: [Number(session.state.cargo.side.toFixed(2)), Number(session.state.cargo.aft.toFixed(2))],
        crashed: session.state.crashed ? session.state.crashed.cause : null,
      },
      scene.info ? scene.info(session, note) : {},
    );
    window.__shotReady = true;
  });
}
