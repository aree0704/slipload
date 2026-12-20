// Prints draw calls, triangles and scatter detail for each flight shot scene, as rendered in the
// headless browser at 1280x720. Usage: node tools/perf.mjs [scene ...]

import { startSession } from './browser-driver.mjs';

const scenes = process.argv.slice(2).length ? process.argv.slice(2) : ['cover', 'coast', 'cockpit'];
const session = await startSession({ port: 8149, debugPort: 9349 });
let failed = false;
try {
  for (const name of scenes) {
    await session.open(`?shot=${name}&seed=1`);
    await session.waitFor('window.__shotReady === true', 240000);
    const info = JSON.parse(await session.evaluate(`JSON.stringify((() => {
      const app = window.__slipload.app;
      const scatter = app.world.group.getObjectByName('scatter');
      let instances = 0, drawn = 0, near = 0, far = 0;
      scatter.children.forEach((m) => {
        instances += m.visible && !m.name.endsWith('-far') ? m.count : 0;
        if (!m.visible) return;
        drawn += m.count;
        if (m.name.endsWith('-far')) far += m.count; else near += m.count;
      });
      const tris = (geo) => (geo.index ? geo.index.count : geo.attributes.position.count) / 3;
      let nearTris = 0, farTris = 0, otherTris = 0;
      scatter.children.forEach((m) => { if (!m.visible) return; if (m.name.endsWith('-far')) farTris += m.count * tris(m.geometry); else nearTris += m.count * tris(m.geometry); });
      app.world.group.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.visible) otherTris += tris(o.geometry); });
      window.__perfSplit = { nearTris, farTris, otherTris };
      return { split: window.__perfSplit, calls: window.__shotInfo.calls, triangles: window.__shotInfo.triangles, scatterMeshes: scatter.children.length, nearInstances: near, farInstances: far, pixelRatio: app.renderer.getPixelRatio() };
    })())`));
    console.log(`${name.padEnd(8)} calls ${String(info.calls).padStart(4)}  triangles ${String(info.triangles).padStart(9)}  scatter meshes ${info.scatterMeshes}  near ${info.nearInstances}  far ${info.farInstances}  dpr ${info.pixelRatio}`);
    console.log(`         scatter near ${Math.round(info.split.nearTris)} tris, far ${Math.round(info.split.farTris)} tris, world meshes ${Math.round(info.split.otherTris)} tris (before culling)`);
  }
  for (const e of session.errors()) {
    failed = true;
    console.log(`console ${e.type}: ${e.text.slice(0, 200)}`);
  }
} finally {
  await session.close();
}
process.exit(failed ? 1 : 0);
