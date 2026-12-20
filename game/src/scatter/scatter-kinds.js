// Registry of every scatter kind: the name a region uses to the geometry it instances.

import { pineTreeGeometry, spruceTreeGeometry } from './pine-tree.js';
import { broadleafTreeGeometry, cottonwoodGeometry } from './broadleaf-tree.js';
import { palmTreeGeometry } from './palm-tree.js';
import { sageBushGeometry, juniperGeometry, hedgeClumpGeometry } from './bush.js';
import { boulderGeometry, rockSpireGeometry, seaStackGeometry } from './rocks.js';
import { cabinGeometry, townHouseGeometry, hangarGeometry, alpineHutGeometry } from './buildings.js';
import { barnGeometry, siloGeometry, hayBaleGeometry, fencePanelGeometry, cowGeometry } from './farm-objects.js';
import { fishingBoatGeometry, sailBoatGeometry, buoyGeometry, jettyGeometry } from './harbour-objects.js';
import { lighthouseGeometry, windTurbineGeometry, windsockGeometry, radioMastGeometry, runwayMarkerGeometry } from './tall-landmarks.js';

export const SCATTER_KINDS = {
  pine: pineTreeGeometry,
  spruce: spruceTreeGeometry,
  broadleaf: broadleafTreeGeometry,
  cottonwood: cottonwoodGeometry,
  palm: palmTreeGeometry,
  sage: sageBushGeometry,
  juniper: juniperGeometry,
  hedge: hedgeClumpGeometry,
  boulder: () => boulderGeometry(0xb4583a, 0x9c4a30),
  greyBoulder: () => boulderGeometry(0x9a9a94, 0x7f8078),
  spire: () => rockSpireGeometry(),
  seaStack: seaStackGeometry,
  cabin: cabinGeometry,
  townHouse: townHouseGeometry,
  hangar: hangarGeometry,
  alpineHut: alpineHutGeometry,
  barn: barnGeometry,
  silo: siloGeometry,
  hayBale: hayBaleGeometry,
  fence: fencePanelGeometry,
  cow: cowGeometry,
  fishingBoat: fishingBoatGeometry,
  sailBoat: sailBoatGeometry,
  buoy: buoyGeometry,
  jetty: jettyGeometry,
  lighthouse: lighthouseGeometry,
  windTurbine: windTurbineGeometry,
  windsock: windsockGeometry,
  radioMast: radioMastGeometry,
  runwayMarker: runwayMarkerGeometry,
};

export function scatterKindNames() {
  return Object.keys(SCATTER_KINDS);
}
