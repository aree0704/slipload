// Entry point of SLIPLOAD: creates the application and either runs a screenshot scene or
// starts the game.

import { stepFlight } from './flight/flight-step.js';
import { stepCargoShift } from './flight/cargo-shift.js';
import { MISSIONS } from './missions/mission-list.js';
import { createGameApp } from './app/game-app.js';
import { shotRequest, runShot } from './shot-mode/shot-director.js';
import { createScreenFlow } from './screens/screen-flow.js';
import { fpsRequested, createFpsReadout } from './app/fps-readout.js';

const viewCanvas = document.getElementById('view');
const hudCanvas = document.getElementById('hud');
const app = createGameApp(viewCanvas, hudCanvas);
window.__slipload = { app, MISSIONS, stepFlight, stepCargoShift };

const shot = shotRequest();
// Shots use a fresh in-memory career so they never read or write the player's save.
const flow = createScreenFlow(app, document.getElementById('screens'), { memoryOnly: !!shot });
window.__slipload.flow = flow;
if (shot) {
  runShot(app, shot, flow);
} else {
  if (fpsRequested(window.location.search)) createFpsReadout(app, document.body);
  flow.title();
  app.start();
}
