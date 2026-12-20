// Entry point of SLIPLOAD: creates the application and either runs a screenshot scene or
// starts the game.

import { stepFlight } from './flight/flight-step.js';
import { stepCargoShift } from './flight/cargo-shift.js';
import { MISSIONS } from './missions/mission-list.js';
import { createGameApp } from './app/game-app.js';
import { shotRequest, runShot } from './shot-mode/shot-director.js';

const viewCanvas = document.getElementById('view');
const hudCanvas = document.getElementById('hud');
const app = createGameApp(viewCanvas, hudCanvas);
window.__slipload = { app, MISSIONS, stepFlight, stepCargoShift };

const shot = shotRequest();
if (shot) {
  runShot(app, shot, null);
} else {
  app.startSortie(MISSIONS[0].id, { seed: 1 });
  app.start();
}
