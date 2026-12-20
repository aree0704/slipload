// Writes the game's full title (built from the true counts in game-title.js) into
// game/index.html's <title> and the README's first heading, and prints it with its length.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fullTitle, contentCounts } from '../game/src/app/game-title.js';
import { FEAT_TOTAL, REFIT_TOTAL } from '../game/src/career/career-store.js';

const title = fullTitle(contentCounts({ refits: REFIT_TOTAL, feats: FEAT_TOTAL }));
const html = readFileSync('game/index.html', 'utf8').replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
writeFileSync('game/index.html', html);
if (existsSync('README.md')) {
  const readme = readFileSync('README.md', 'utf8').replace(/^# .*$/m, `# ${title}`);
  writeFileSync('README.md', readme);
}
console.log(title.length, title);
