// Opens the game's title page in the headless browser and prints the value of one async
// expression evaluated there (window.__slipload holds the app, missions and screen flow).
//   node tools/eval.mjs "window.__slipload.MISSIONS.length"

import { startSession } from './browser-driver.mjs';

const expression = process.argv[2] || 'document.title';
const session = await startSession({ port: 8147, debugPort: 9347 });
try {
  await session.open('');
  await session.waitFor('window.__slipload && window.__slipload.flow && window.__slipload.flow.screens.current === "title"', 120000);
  const value = await session.evaluate(`(async () => { const v = await (async () => (${expression}))(); return typeof v === 'string' ? v : JSON.stringify(v); })()`);
  console.log(value);
  for (const e of session.errors()) console.log(`console ${e.type}: ${e.text.slice(0, 300)}`);
} catch (err) {
  console.error(`eval failed: ${err.message}`);
  process.exitCode = 1;
} finally {
  await session.close();
}
