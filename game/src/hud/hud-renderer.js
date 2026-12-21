// Draws the whole flight HUD on the 2D canvas over the 3D view: sizes the canvas, scales the
// 1280 x 720 design grid to it and calls each element in order.

import { LAYOUT, GRID, fitLayout } from './hud-layout.js';
import { drawTopBar } from './top-bar.js';
import { drawMissionPanel } from './mission-panel.js';
import { drawDecisionCard, decisionAt } from './decision-card.js';
import { drawCargoCallout } from './cargo-callout.js';
import { drawLoadPanel } from './load-panel.js';
import { drawCompassTape } from './compass-tape.js';
import { drawStatusCallout, flightWarning } from './status-callout.js';
import { drawRadioLine } from './radio-line.js';
import { drawMinimap } from './minimap.js';
import { drawConditionsPanel } from './conditions-panel.js';
import { drawAirframePanel } from './airframe-panel.js';
import { drawSystemsPanel } from './systems-panel.js';
import { drawSpeedTape, drawAltitudeTape } from './tape-gauges.js';
import { drawRingLabel, drawRunwayLabels, drawTouchdownMarker } from './world-labels.js';
import { drawScorePopups } from './score-popup-layer.js';
import { drawControlsStrip } from './controls-strip.js';
import { drawInstrumentPanel } from '../instruments/instrument-panel.js';
import { bearingTo } from '../mission-types/rule-base.js';

export const MAX_BACKING_WIDTH = 1920;

export function createHudRenderer(canvas) {
  const g = canvas.getContext('2d');
  let scale = 1;
  return {
    canvas,
    context: g,
    resize(width, height, pixelRatio) {
      // The backing store follows the device ratio but never passes MAX_BACKING_WIDTH pixels:
      // the browser stretches it to the window, and text stays readable.
      const ratio = Math.min(pixelRatio || 1, MAX_BACKING_WIDTH / width);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      scale = fitLayout(canvas.width, canvas.height).scale;
    },
    decisionIndex(event, active) {
      const bounds = canvas.getBoundingClientRect();
      const x = (event.clientX - bounds.left) * GRID.width / bounds.width;
      const y = (event.clientY - bounds.top) * GRID.height / bounds.height;
      return decisionAt(LAYOUT.decision, active, x, y);
    },
    clear() {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
    },
    // view: the sortie's HUD view (state, rule, mission, world, radio, decisions, camera, ...).
    draw(view) {
      this.clear();
      g.setTransform(scale, 0, 0, scale, 0, 0);
      // The layout is already anchored to this canvas (fitLayout on resize).
      const gridWidth = GRID.width;
      const gridHeight = GRID.height;
      const { state, rule } = view;
      const target = rule.divertStrip ? { x: rule.divertStrip.x, y: rule.divertStrip.elevation, z: rule.divertStrip.z, name: rule.divertStrip.name } : rule.target(state);
      const targetBearing = target ? bearingTo(state, target.x, target.z) : null;
      const cockpit = view.cockpit;

      view.popups.project(view.camera, gridWidth, gridHeight);
      drawRunwayLabels(g, view.camera, gridWidth, gridHeight, view.world.strips, state, target);
      drawRingLabel(g, view.camera, gridWidth, gridHeight, rule.target(state), state, view.mission.params ? view.mission.params.speedBand : null);
      drawTouchdownMarker(g, view.camera, gridWidth, gridHeight, view.prediction, !cockpit && !target?.radius);
      drawScorePopups(g, view.popups);

      drawTopBar(g, LAYOUT.topBar, view.countStrip);
      const pending = !!view.decisions.active;
      drawMissionPanel(g, pending ? LAYOUT.pendingMission : LAYOUT.mission, view);
      if (!cockpit || pending) drawDecisionCard(g, pending ? LAYOUT.decision : LAYOUT.decisionLog, view.decisions);
      drawCompassTape(g, LAYOUT.compass, state.heading, targetBearing);
      const warning = flightWarning(state, view.outOfBounds);
      drawStatusCallout(g, LAYOUT.callout, warning || (rule.divertStrip ? { text: `DIVERT: LAND AT ${rule.divertStrip.name}`, tone: 'warn' } : rule.callout(state)));
      drawRadioLine(g, LAYOUT.radio, view.radio, view.time);
      drawMinimap(g, LAYOUT.minimap, view);
      drawConditionsPanel(g, LAYOUT.conditions, view);
      drawAirframePanel(g, LAYOUT.airframe, state);

      if (cockpit) {
        drawInstrumentPanel(g, LAYOUT.cockpitPanel, { state, targetBearing, elevationOffset: view.elevationOffset, decisionActive: !!view.decisions.active, time: view.time }, true);
      } else {
        drawLoadPanel(g, LAYOUT.load, state, view.time);
        drawCargoCallout(g, LAYOUT.cargo, view, gridWidth, gridHeight);
        drawSystemsPanel(g, LAYOUT.systems, state, view.refitNames);
        drawSpeedTape(g, LAYOUT.speedTape, state);
        drawAltitudeTape(g, LAYOUT.altitudeTape, state, view.elevationOffset);
        rule.drawHud(g, LAYOUT.missionHud, state, view);
        drawInstrumentPanel(g, LAYOUT.gauges, { state, targetBearing, elevationOffset: view.elevationOffset, decisionActive: !!view.decisions.active, time: view.time }, false);
      }
      drawControlsStrip(g, LAYOUT.controls);
      if (cockpit) {
        // In the cockpit the tapes move up beside the windshield; the load diagram sits left.
        drawSpeedTape(g, pending ? LAYOUT.pendingCockpitSpeed : LAYOUT.cockpitSpeedTape, state);
        drawAltitudeTape(g, LAYOUT.cockpitAltitudeTape, state, view.elevationOffset);
        if (!view.decisions.active) drawLoadPanel(g, LAYOUT.cockpitLoad, state, view.time);
      }
    },
  };
}
