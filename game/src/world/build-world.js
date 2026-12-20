// Builds one region into a scene: terrain, water, sky, clouds, lights, scatter and airstrips,
// and exposes the height and surface queries the flight model and missions use.

import * as THREE from '../../vendor/three.module.min.js';
import { createTerrainGrid } from '../terrain/terrain-grid.js';
import { flattenAirstrips, stripAt, stripWeight } from '../terrain/airstrip-flatten.js';
import { bakeAlbedo } from '../terrain/albedo-bake.js';
import { castShadows } from "../terrain/cast-shadows.js";
import { createTerrainMaterial } from '../terrain/terrain-material.js';
import { buildTerrainMesh } from '../terrain/terrain-mesh.js';
import { buildRunwayMeshes } from '../terrain/runway-mesh.js';
import { createWaterSurface } from '../water/water-surface.js';
import { createSkyDome } from '../sky/sky-dome.js';
import { createCloudField } from '../sky/cloud-field.js';
import { createSunLight, createSceneFog } from '../sky/sun-light.js';
import { createScatterBuilder } from '../scatter/scatter-builder.js';
import { createRng } from '../core/random.js';
import { blendTo } from '../regions/paint-tools.js';

// Wraps the region's paint so the cleared apron around each strip is painted too.
function paintWithAprons(region) {
  const basePaint = region.paint;
  const strips = region.airstrips;
  const apron = region.look.apron;
  return function paint(x, z, h, flat, out) {
    basePaint(x, z, h, flat, out);
    for (const strip of strips) {
      if (strip.water) continue;
      if (Math.abs(x - strip.x) > strip.length || Math.abs(z - strip.z) > strip.length) continue;
      const w = stripWeight(strip, x, z);
      if (w > 0) blendTo(out, apron, Math.min(1, w * 1.35) * 0.64);
    }
  };
}

export function buildWorld(region) {
  const rng = createRng(region.seed);
  const grid = createTerrainGrid(region.height);
  for (const strip of region.airstrips) {
    if (strip.water) strip.elevation = region.waterLevel;
    else if (strip.elevation === undefined) strip.elevation = Math.max(grid.heightAt(strip.x, strip.z), region.waterLevel + 3) + (strip.lift || 0);
  }
  flattenAirstrips(grid, region.airstrips);
  const painted = Object.assign({}, region, { paint: paintWithAprons(region) });
  const albedo = bakeAlbedo(painted, grid);
  const terrainMaterial = createTerrainMaterial(region, albedo.texture);
  const terrain = buildTerrainMesh(grid, painted, terrainMaterial);
  const sky = createSkyDome(region.sky);
  const water = createWaterSurface(region, grid, albedo.texture, sky.mesh);
  const clouds = createCloudField(region.sky, region.seed);
  const lights = createSunLight(region.sky);
  const builder = createScatterBuilder();
  region.populate(builder, grid, rng, region);
  castShadows(albedo, builder, region.sky);
  const scatter = builder.build();
  const runways = buildRunwayMeshes(region.airstrips);

  const group = new THREE.Group();
  group.name = `world-${region.id}`;
  group.add(sky.mesh, terrain, water.mesh, runways, scatter, clouds.mesh, lights.group);

  const surface = { kind: 'ground', strip: null, wallName: region.wallName };
  function surfaceAt(x, z) {
    const strip = stripAt(region.airstrips, x, z);
    surface.strip = strip;
    if (strip) surface.kind = strip.water ? 'water' : strip.surface === 'grass' ? 'grass' : 'runway';
    else surface.kind = grid.heightAt(x, z) < region.waterLevel - 0.25 ? 'water' : 'ground';
    return surface;
  }
  return {
    region,
    group,
    grid,
    albedo,
    fog: createSceneFog(region.sky),
    heightAt: grid.heightAt,
    flatnessAt: grid.flatnessAt,
    surfaceAt,
    waterLevel: region.waterLevel,
    strips: region.airstrips,
    scatterCount: builder.total(),
    update(dt, time, camera) {
      water.update(time);
      clouds.update(dt, 2, 1);
      sky.follow(camera);
      scatter.updateDetail(camera);
    },
    dispose() {
      group.traverse((node) => {
        if (node.geometry) node.geometry.dispose();
        if (node.material && node.material.map) node.material.map.dispose();
      });
      albedo.texture.dispose();
      water.dispose();
      sky.dispose();
    },
  };
}
