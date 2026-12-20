// Runs a shot query without saving an image and prints the flight trace and shot info:
// how the autopilot flew the real rules up to the shot.
//   node tools/probe.mjs "?shot=cover&seed=1"

import { startSession } from './browser-driver.mjs';

const query = process.argv[2] || '?shot=cover&seed=1';
const session = await startSession({ port: 8139, debugPort: 9339 });
try {
  await session.open(query);
  await session.waitFor('window.__shotReady === true', 240000);
  const trace = await session.evaluate('(window.__shotTrace || []).join("\\n")');
  console.log(trace);
  console.log(await session.evaluate('JSON.stringify(window.__shotInfo || {})'));
  for (const m of session.errors()) console.log(`console ${m.type}: ${m.text}`);
} catch (err) {
  console.error(`probe failed: ${err.message}`);
  for (const m of session.messages.slice(-10)) console.error(`  ${m.type}: ${m.text}`);
  process.exitCode = 1;
} finally {
  await session.close();
}
