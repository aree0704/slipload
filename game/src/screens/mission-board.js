// The mission board: pilot and dispatcher on the left, every stage as a colour band with its
// sorties (type icon, medal, best score, cargo) in the middle, the hangar and the refit shop on
// the right, and the count strip across the top. Clicking a sortie selects it; FLY starts it.

import { el } from './screen-manager.js';
import { iconCanvas, medalCanvas } from './type-icons.js';
import { buildHangarColumn } from './board-hangar.js';
import { buildPilotColumn } from './board-pilot.js';
import { MISSIONS } from '../missions/mission-list.js';
import { REGIONS } from '../regions/region-list.js';
import { MISSION_TYPE_INFO } from '../mission-types/mission-type-registry.js';
import { MEDAL_COLORS } from '../mission-types/medals.js';
import { GAME_NAME, TAGLINE } from '../app/game-title.js';
import { airframeById } from '../aircraft/airframe-hangar.js';

function sortieCard(mission, career, selected, onSelect) {
  const info = MISSION_TYPE_INFO[mission.type];
  const medal = career.medalOf(mission.id);
  const best = career.data.best[mission.id];
  const open = career.isUnlocked(mission);
  const card = el(`div.sortie${selected ? '.selected' : ''}${open ? '' : '.locked'}`, { onclick: open ? () => onSelect(mission) : null }, [
    el('div.sortie-head', {}, [
      el('span.sortie-number', { text: String(mission.number).padStart(2, '0') }),
      iconCanvas(info.icon, 22, info.color),
      el('span.sortie-type', { text: info.short || info.label, style: { color: info.color } }),
      medalCanvas(medal, MEDAL_COLORS[medal], 24),
    ]),
    el('div.sortie-name', { text: mission.name }),
    el('div.sortie-objective', { text: mission.objective }),
    el('div.sortie-foot', {}, [
      el('span', { text: mission.cargo && mission.cargo.crates ? `${mission.cargo.crates} PCS · ${mission.cargo.mass} KG` : mission.type === 'waterBombing' ? 'WATER TANK' : mission.type === 'cropDusting' ? 'CHEM HOPPER' : 'NO FREIGHT' }),
      el('span.sortie-best', { text: best ? `BEST ${best.score}` : open ? `GOLD ${mission.medals.gold}` : 'LOCKED' }),
    ]),
  ]);
  return card;
}

function stageBand(region, career, selectedId, onSelect) {
  const missions = MISSIONS.filter((m) => m.region === region.id);
  const [a, b, c] = region.band;
  const medals = missions.filter((m) => career.medalOf(m.id) !== 'none').length;
  return el('section.stage', {}, [
    el('div.stage-band', { style: { background: `linear-gradient(90deg, ${a}, ${b} 60%, ${c})` } }, [
      el('span.stage-name', { text: region.name }),
      el('span.stage-sub', { text: region.tagline || region.blurb || '' }),
      el('span.stage-count', { text: `${medals} / ${missions.length} MEDALLED` }),
    ]),
    // Four to a row; a stage with five keeps them on one row so the board still fits the screen.
    el(missions.length === 5 ? 'div.stage-sorties.five' : 'div.stage-sorties', {}, missions.map((m) => sortieCard(m, career, m.id === selectedId, onSelect))),
  ]);
}

// Every mission type with its icon and one-line rule, so the board explains how each one plays.
function typeLegend() {
  const used = new Set(MISSIONS.map((m) => m.type));
  return el('div.type-legend', {}, Object.entries(MISSION_TYPE_INFO).filter(([id]) => used.has(id)).map(([id, info]) =>
    el('div.type-row', {}, [iconCanvas(info.icon, 18, info.color), el('b', { text: info.label, style: { color: info.color } }), el('span', { text: info.rule })]),
  ));
}

function withLegend(column) {
  column.appendChild(el('div.panel-title', { text: 'MISSION TYPES' }));
  column.appendChild(typeLegend());
  return column;
}

function loadoutLine(mission) {
  const spec = airframeById(mission.airframe);
  const freight = mission.cargo && mission.cargo.crates ? `${mission.cargo.crates} LOOSE CRATES ${mission.cargo.mass} KG` : mission.type === 'cropDusting' ? 'CHEM HOPPER' : 'WATER TANK';
  const wind = mission.wind ? `WIND ${String(mission.wind.from).padStart(3, '0')}\u00b0 ${mission.wind.knots} KT` : 'CALM';
  return `${spec.name} \u00b7 ${freight} \u00b7 ${wind} \u00b7 FUEL ${Math.round((mission.fuelFraction || 1) * 100)}%`;
}

function briefPanel(mission, onFly) {
  const info = MISSION_TYPE_INFO[mission.type];
  return el('div.brief', {}, [
    el('div.brief-title', { text: `SORTIE ${String(mission.number).padStart(2, '0')}  ${mission.name}` }),
    el('div.brief-rule', { text: `${info.label}: ${info.rule}` }),
    el('div.brief-text', { text: mission.brief }),
    el('div.brief-loadout', { text: loadoutLine(mission) }),
    el('div.brief-medals', { text: `BRONZE ${mission.medals.bronze}   SILVER ${mission.medals.silver}   GOLD ${mission.medals.gold}` }),
    el('div.brief-actions', {}, [el('button.fly', { text: 'FLY  [ENTER]', onclick: () => onFly(mission) }), el('span.brief-hint', { text: 'CLICK A SORTIE TO READ IT \u00b7 CLICK AN AIRFRAME TO FLY IT INSTEAD' })]),
  ]);
}

// options: { career, counts, countStrip, selectedId, onSelect, onFly, onBuy, onAirframe, airframeId }
export function buildMissionBoard(options) {
  const { career } = options;
  const selected = MISSIONS.find((m) => m.id === options.selectedId) || MISSIONS[0];
  const root = el('div.board', {}, [
    el('header.board-top', {}, [
      el('span.board-name', { text: GAME_NAME }),
      el('span.board-tagline', { text: TAGLINE }),
      el('div.board-counts', {}, [
        el('div', { text: options.countStrip.product }),
        el('div', { text: options.countStrip.extras }),
      ]),
    ]),
    el('div.board-body', {}, [
      withLegend(buildPilotColumn(career, options.counts)),
      el('div.board-stages', {}, [
        ...REGIONS.map((r) => stageBand(r, career, selected.id, options.onSelect)),
        briefPanel(selected, options.onFly),
      ]),
      buildHangarColumn(options.renderer, career, options.airframeId, options.onAirframe, options.onBuy),
    ]),
  ]);
  return root;
}
