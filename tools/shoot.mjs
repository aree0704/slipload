// Takes the screenshots listed in shots.json (or the ones named on the command line): opens each
// shot query in the headless browser, waits for the game's ready signal and saves a 1280x720 JPEG.
//   node tools/shoot.mjs            all shots
//   node tools/shoot.mjs 1 3        shots whose file name starts with 1 or 3
//   node tools/shoot.mjs --query "?shot=cover&seed=1" --out /tmp/x.jpg

import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startSession, sleep } from './browser-driver.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MAX_BYTES = 256 * 1024;

function parseArgs(argv) {
  const picks = [];
  let query = null;
  let out = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--query') query = argv[++i];
    else if (argv[i] === '--out') out = argv[++i];
    else picks.push(argv[i]);
  }
  return { picks, query, out };
}

async function capture(session, query, file) {
  await session.open(query);
  await session.waitFor('window.__shotReady === true', 240000);
  await sleep(400);
  let quality = 88;
  let image = await session.screenshot(quality);
  while (image.length > MAX_BYTES && quality > 50) {
    quality -= 2;
    image = await session.screenshot(quality);
  }
  writeFileSync(file, image);
  const info = await session.evaluate('JSON.stringify(window.__shotInfo || {})');
  console.log(`${file}  ${image.length} bytes  q${quality}  ${info}`);
  for (const m of session.errors()) console.log(`  console ${m.type}: ${m.text}`);
}

const args = parseArgs(process.argv.slice(2));
const session = await startSession();
try {
  if (args.query) {
    await capture(session, args.query, args.out || '/tmp/pp-shot.jpg');
  } else {
    const shots = JSON.parse(readFileSync(join(ROOT, 'shots.json'), 'utf8'));
    for (const shot of shots) {
      if (args.picks.length && !args.picks.some((p) => shot.name.startsWith(p))) continue;
      await capture(session, shot.query, join(ROOT, 'screenshots', shot.name));
    }
  }
} catch (err) {
  console.error(`shoot failed: ${err.message}`);
  for (const m of session.messages.slice(-12)) console.error(`  ${m.type}: ${m.text}`);
  process.exitCode = 1;
} finally {
  await session.close();
}
