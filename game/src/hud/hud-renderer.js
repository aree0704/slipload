// Draws the whole flight HUD on the 2D canvas over the 3D view: sizes the canvas, scales the
// 1280 x 720 design grid to it and calls each element in order.

import { LAYOUT, HUD_WIDTH, HUD_HEIGHT } from './hud-layout.js';
import { drawTopBar } from './top-bar.js';
import { drawMissionPanel } from './mission-panel.js';
import { drawDecisionCard } from './decision-card.js';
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

export function createHudRenderer(canvas) {
  const g = canvas.getContext('2d');
  let scale = 1;
  return {
    canvas,
    context: g,
    resize(width, height, pixelRatio) {
      const ratio = pixelRatio || 1;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      scale = canvas.width / HUD_WIDTH;
    },
    clear() {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
    },
    // view: the sortie's HUD view (state, rule, mission, world, radio, decisions, camera, ...).
    draw(view) {
      this.clear();
      g.setTransform(scale, 0, 0, scale, 0, 0);
      // The design grid is fitted to the width; anchor the bottom elements to the real bottom.
      const gridHeight = canvas.height / scale;
      const shift = gridHeight - HUD_HEIGHT;
      const { state, rule } = view;
      const target = rule.divertStrip ? { x: rule.divertStrip.x, y: rule.divertStrip.elevation, z: rule.divertStrip.z, name: rule.divertStrip.name } : rule.target(state);
      const targetBearing = target ? bearingTo(state, target.x, target.z) : null;
      const cockpit = view.cockpit;

      view.popups.project(view.camera, HUD_WIDTH, gridHeight);
      drawRunwayLabels(g, view.camera, HUD_WIDTH, gridHeight, view.world.strips, state);
      drawRingLabel(g, view.camera, HUD_WIDTH, gridHeight, rule.target(state), state, view.mission.params ? view.mission.params.speedBand : null);
      drawTouchdownMarker(g, view.camera, HUD_WIDTH, gridHeight, view.prediction);
      drawScorePopups(g, view.popups);

      drawTopBar(g, LAYOUT.topBar, view.countStrip);
      drawMissionPanel(g, LAYOUT.mission, view);
      drawDecisionCard(g, LAYOUT.decision, view.decisions, view.time);
      drawCompassTape(g, LAYOUT.compass, state.heading, targetBearing);
      const warning = flightWarning(state, view.outOfBounds);
      drawStatusCallout(g, LAYOUT.callout, warning || (rule.divertStrip ? { text: `DIVERT: LAND AT ${rule.divertStrip.name}`, tone: 'warn' } : rule.callout(state)));
      drawRadioLine(g, LAYOUT.radio, view.radio, view.time);
      drawMinimap(g, LAYOUT.minimap, view);
      drawConditionsPanel(g, LAYOUT.conditions, view);
      drawAirframePanel(g, LAYOUT.airframe, state);

      g.save();
      g.translate(0, shift);
      if (cockpit) {
        const rect = { x: 150, y: 448, w: 980, h: 254 };
        drawInstrumentPanel(g, rect, { state, targetBearing, elevationOffset: view.elevationOffset, decisionActive: !!view.decisions.active, time: view.time }, true);
      } else {
        drawLoadPanel(g, LAYOUT.load, state, view.time);
        drawSystemsPanel(g, LAYOUT.systems, state, view.refitNames);
        drawSpeedTape(g, LAYOUT.speedTape, state);
        drawAltitudeTape(g, LAYOUT.altitudeTape, state, view.elevationOffset);
        rule.drawHud(g, LAYOUT.missionHud, state, view);
        drawInstrumentPanel(g, LAYOUT.gauges, { state, targetBearing, elevationOffset: view.elevationOffset, decisionActive: !!view.decisions.active, time: view.time }, false);
      }
      drawControlsStrip(g, LAYOUT.controls);
      g.restore();
      if (cockpit) {
        // In the cockpit the tapes move up beside the windshield and the load panel stays.
        drawSpeedTape(g, { x: 316, y: 176, w: 74, h: 250 }, state);
        drawAltitudeTape(g, { x: 890, y: 176, w: 74, h: 250 }, state, view.elevationOffset);
        drawLoadPanel(g, { x: 8, y: 380, w: 296, h: 170 }, state, view.time);
        drawSystemsPanel(g, { x: 976, y: 368, w: 296, h: 182 }, state, view.refitNames);
      }
    },
  };
}
