// Start a new video: make its folder next to the engine, with the standard layout.
//   node scripts/new-video.mjs "jacob Fugger"
//   <name>/script  the script, narration plan, segments.json      <name>/audio  voice and music masters
//   <name>/out     every render and still while working (temporary: emptied when the video ships, with the user's yes)
//   <name>/final   only what ships: the final video, thumbnails, Short
// Safe to run on an existing video folder: it only adds what is missing.
import fs from 'node:fs';
import path from 'node:path';

const name = process.argv[2];
if (!name) {
  console.error('Usage: node scripts/new-video.mjs "<video name>"');
  process.exit(2);
}
const root = path.resolve('..', name);
for (const d of ['script', 'audio', 'out', 'final']) {
  const p = path.join(root, d);
  console.log(`${fs.existsSync(p) ? 'exists ' : 'created'}  ${p}`);
  fs.mkdirSync(p, { recursive: true });
}
