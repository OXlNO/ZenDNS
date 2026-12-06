/*
 * ZenDNS release checksums.
 *
 * Writes a SHA-256 checksum file for every file in the dist folder, plus a
 * small "checksums.txt" that people can paste into a bug report.
 *
 * Run with:  npm run checksums
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

function sha256(file) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(file));
  return hash.digest('hex');
}

function main() {
  if (!fs.existsSync(DIST)) {
    console.error('No dist folder yet. Build first with:  npm run build');
    process.exit(1);
  }

  const files = fs.readdirSync(DIST)
    .filter(n => !n.endsWith('.blockmap') && !n.endsWith('.yml') && n !== 'checksums.txt')
    .map(n => path.join(DIST, n))
    .filter(p => fs.statSync(p).isFile())
    .sort();

  if (!files.length) {
    console.error('The dist folder is empty. Build first with:  npm run build');
    process.exit(1);
  }

  const lines = files.map(f => {
    const h = sha256(f);
    console.log(h + '  ' + path.basename(f));
    return h + '  ' + path.basename(f);
  });

  const out = path.join(DIST, 'checksums.txt');
  fs.writeFileSync(out, lines.join('\n') + '\n', 'utf8');
  console.log('\nWrote ' + path.relative(ROOT, out));

  // also drop the checksums next to the source tree so they can be copied
  // into a GitHub release without hunting through dist
  fs.writeFileSync(path.join(ROOT, 'checksums.txt'), lines.join('\n') + '\n', 'utf8');
  console.log('Wrote checksums.txt');
}

main();
