// Renders the cover scene at several window sizes, reads every HUD panel's rectangle from the
// layout code (game/src/hud/hud-layout.js) for the chase and the cockpit view, and fails if two
// panels intersect or one leaves the screen. Saves one JPEG per size to /tmp for a look.
//   node tools/layout-check.mjs [WxH ...]

import { writeFileSync } from 'node:fs';
import { startSession } from './browser-driver.mjs';

const DEFAULT_SIZES = ['1280x600', '1366x768', '1920x1080', '2048x1030', '2560x1300', '1024x768'];
const sizes = (process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT_SIZES).map((s) => s.split('x').map(Number));

// Rectangles that share an edge do not count as overlapping.
function intersects(a, b) {
  return a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
}

function problems(rects, width, height) {
  const out = [];
  const names = Object.keys(rects);
  for (const name of names) {
    const r = rects[name];
    if (r.x < -0.5 || r.y < -0.5 || r.x + r.w > width + 0.5 || r.y + r.h > height + 0.5) out.push(`${name} leaves the screen`);
  }
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      if (intersects(rects[names[i]], rects[names[j]])) out.push(`${names[i]} overlaps ${names[j]}`);
    }
  }
  return out;
}

let failures = 0;
for (const [width, height] of sizes) {
  const session = await startSession({ port: 8151, debugPort: 9351, width, height });
  try {
    await session.open('?shot=cover&seed=1');
    await session.waitFor('window.__shotReady === true', 300000);
    const measured = JSON.parse(await session.evaluate(`import('./src/hud/hud-layout.js').then((m) => JSON.stringify({
      css: [innerWidth, innerHeight],
      chase: m.panelRects(innerWidth, innerHeight, false),
      cockpit: m.panelRects(innerWidth, innerHeight, true),
      chaseIdle: m.panelRects(innerWidth, innerHeight, false, false),
      cockpitIdle: m.panelRects(innerWidth, innerHeight, true, false),
    }))`));
    const [cw, ch] = measured.css;
    const found = ['chase', 'cockpit', 'chaseIdle', 'cockpitIdle'].flatMap(mode =>
      problems(measured[mode], cw, ch).map(p => `${mode}: ${p}`));
    for (const e of session.errors()) found.push(`console ${e.type}: ${e.text.slice(0, 160)}`);
    const file = `/tmp/layout-${width}x${height}.jpg`;
    writeFileSync(file, await session.screenshot(80));
    console.log(`${found.length ? 'FAIL' : 'PASS'}  ${width}x${height} (window ${cw}x${ch})  ${file}`);
    for (const p of found) console.log(`      ${p}`);
    failures += found.length ? 1 : 0;
  } finally {
    await session.close();
  }
}
console.log(failures ? `${failures} size(s) failed` : 'all sizes passed');
process.exit(failures ? 1 : 0);
