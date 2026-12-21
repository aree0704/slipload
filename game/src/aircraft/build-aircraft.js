// Assembles an airframe from its named parts: fuselage, wings, struts, tail, propellers,
// gear or floats, nacelles, glazing, livery stripes and registration letters.

import * as THREE from '../../vendor/three.module.min.js';
import { createAircraftMaterials } from './aircraft-materials.js';
import { buildCargoBay } from './parts/cargo-bay.js';
import { buildFuselage } from './parts/fuselage.js';
import { buildWings } from './parts/wings.js';
import { buildStruts } from './parts/struts.js';
import { buildTail } from './parts/tail.js';
import { buildPropeller } from './parts/propeller.js';
import { buildLandingGear } from './parts/landing-gear.js';
import { buildFloats } from './parts/floats.js';
import { buildLiveryStripes } from './parts/livery-stripes.js';
import { buildRegistration } from './parts/registration.js';
import { buildCabinGlass } from './parts/cabin-glass.js';
import { buildEngineNacelles } from './parts/engine-nacelles.js';
import { buildSprayBoom } from './parts/spray-boom.js';
import { buildCockpitFrame } from './parts/cockpit-frame.js';
import { dunlinBlueprint } from './blueprints/dunlin-blueprint.js';
import { skimmerBlueprint } from './blueprints/skimmer-blueprint.js';
import { heronBlueprint } from './blueprints/heron-blueprint.js';
import { tansyBlueprint } from './blueprints/tansy-blueprint.js';

export const BLUEPRINTS = {
  dunlin: dunlinBlueprint,
  skimmer: skimmerBlueprint,
  heron: heronBlueprint,
  tansy: tansyBlueprint,
};

export function blueprintFor(spec) {
  return BLUEPRINTS[spec.id] || dunlinBlueprint;
}

export function buildAircraft(spec) {
  const blueprint = blueprintFor(spec);
  const materials = createAircraftMaterials(spec.livery);
  const group = new THREE.Group();
  group.name = `aircraft-${spec.id}`;

  const fuselage = buildFuselage(blueprint, materials);
  const bay = blueprint.cargoBay ? buildCargoBay(spec, materials) : null;
  if (bay) fuselage.add(bay.group);
  const wings = buildWings(blueprint, materials);
  const struts = buildStruts(blueprint, materials);
  const tail = buildTail(blueprint, materials);
  const stripes = buildLiveryStripes(blueprint, materials);
  const glass = buildCabinGlass(blueprint, materials);
  const nacelles = buildEngineNacelles(blueprint, materials);
  const boom = buildSprayBoom(blueprint, materials);
  const registration = buildRegistration(blueprint, spec);
  const gear = blueprint.gear.type === 'floats' ? buildFloats(blueprint, materials) : buildLandingGear(blueprint, materials);
  const propellers = blueprint.props.map((mount, i) => buildPropeller(mount, materials, i));

  const cockpitFrame = buildCockpitFrame(blueprint, materials);

  group.add(fuselage, wings.group, struts, tail.group, stripes, glass, nacelles, boom.group, registration.group, gear.group, cockpitFrame);
  for (const p of propellers) group.add(p.group);
  // Parts hidden from the pilot's seat so the cabin walls do not block the view.
  const exteriorOnly = [fuselage, stripes, glass, registration.group, tail.group];

  return {
    spec,
    blueprint,
    group,
    materials,
    parts: { bay, fuselage, wings, struts, tail, stripes, glass, nacelles, boom, registration, gear, propellers },
    eye: new THREE.Vector3().fromArray(blueprint.eye),
    // Switches between the outside model and the view from the seat.
    setCockpitView(inside) {
      for (const part of exteriorOnly) part.visible = !inside;
      cockpitFrame.visible = inside;
      // From the seat the spinning disc would fill the windshield: show only a faint blur.
      for (const p of propellers) p.fromSeat = inside;
    },
    dispose() {
      group.traverse((node) => {
        if (node.geometry) node.geometry.dispose();
      });
      bay?.cases.dispose();
      registration.texture.dispose();
      registration.material.dispose();
      for (const key of Object.keys(materials)) materials[key].dispose();
    },
  };
}

// Counts the named parts of an assembled aircraft, for the hangar card.
export function countParts(aircraft) {
  let n = 0;
  aircraft.group.traverse((node) => {
    if (node.isMesh) n++;
  });
  return n;
}
